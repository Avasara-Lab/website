export type LintSeverity = "error" | "warning" | "info";

export type LintFinding = {
  rule: string;
  severity: LintSeverity;
  heuristic: boolean;
  title: string;
  explanation: string;
  fix: string;
};

export type LintReport = {
  ok: boolean;
  parseError: string | null;
  experienceEvent: boolean;
  findings: LintFinding[];
};

type JsonObject = Record<string, unknown>;

const EXPERIENCE_EVENT = "experienceevent";
const PII_TOKENS = ["email", "phone", "ssn", "address", "dob"];

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function parseJsonWithLocation(text: string): { value: unknown } | { error: string } {
  try {
    return { value: JSON.parse(text) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON.";
    const positionMatch = /position (\d+)/i.exec(message);
    if (!positionMatch) return { error: `Invalid JSON. ${message}` };
    const position = Number(positionMatch[1]);
    const before = text.slice(0, Math.max(0, position));
    const line = before.split("\n").length;
    const column = before.length - before.lastIndexOf("\n");
    return { error: `Invalid JSON on line ${line}, column ${column}. ${message}` };
  }
}

function descriptorsOf(schema: JsonObject) {
  const raw = schema["meta:descriptors"] ?? schema.descriptors;
  return Array.isArray(raw) ? raw.filter(isObject) : [];
}

function isExperienceEvent(schema: JsonObject) {
  const className = asString(schema["meta:class"]).toLowerCase();
  if (className.includes(EXPERIENCE_EVENT)) return true;
  const allOf = Array.isArray(schema.allOf) ? schema.allOf : [];
  return allOf.some((item) => isObject(item) && asString(item.$ref).toLowerCase().includes(EXPERIENCE_EVENT));
}

function propertyMap(value: unknown) {
  return isObject(value) && isObject(value.properties) ? value.properties : {};
}

function walkFields(
  node: unknown,
  path: string,
  visit: (name: string, field: JsonObject, path: string, depth: number) => void,
  depth = 0,
) {
  if (!isObject(node)) return;
  const properties = propertyMap(node);
  for (const [name, field] of Object.entries(properties)) {
    if (!isObject(field)) continue;
    const nextPath = path ? `${path}.${name}` : name;
    visit(name, field, nextPath, depth + 1);
    walkFields(field, nextPath, visit, depth + 1);
    if (isObject(field.items)) walkFields(field.items, `${nextPath}[]`, visit, depth + 1);
  }
}

function customGroups(schema: JsonObject) {
  const groups: { name: string; node: JsonObject }[] = [];
  if (isObject(schema.definitions)) {
    for (const [name, node] of Object.entries(schema.definitions)) {
      if (isObject(node)) groups.push({ name, node });
    }
  }
  const allOf = Array.isArray(schema.allOf) ? schema.allOf : [];
  allOf.forEach((item, index) => {
    if (!isObject(item)) return;
    const ref = asString(item.$ref);
    if (ref.startsWith("#/definitions/")) return;
    if (ref.includes("ns.adobe.com/xdm/")) return;
    if (isObject(item.properties) || isObject(item.definitions)) {
      groups.push({ name: ref || `allOf[${index}]`, node: item });
    }
  });
  return groups;
}

function fieldNames(node: JsonObject) {
  const names = new Set<string>();
  walkFields(node, "", (name) => names.add(name));
  if (isObject(node.definitions)) {
    for (const child of Object.values(node.definitions)) {
      if (isObject(child)) walkFields(child, "", (name) => names.add(name));
    }
  }
  return names;
}

function hasUsageLabel(field: JsonObject, path: string, descriptors: JsonObject[]) {
  const labels = field["meta:labels"] ?? field["xdm:labels"] ?? field.labels;
  if (Array.isArray(labels) && labels.length > 0) return true;
  if (typeof labels === "string" && labels.trim()) return true;
  return descriptors.some((descriptor) => {
    const type = asString(descriptor["@type"]).toLowerCase();
    if (!type.includes("dule") && !type.includes("usagelabel") && !type.includes("datausage")) return false;
    const source = asString(descriptor["xdm:sourceProperty"] || descriptor.sourceProperty);
    return source === `/${path.replaceAll(".", "/")}` || source.endsWith(`/${path.split(".").at(-1)}`);
  });
}

function looksLikePii(name: string) {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return PII_TOKENS.some((token) => normalized === token || normalized.includes(token));
}

function finding(
  rule: string,
  severity: LintSeverity,
  title: string,
  explanation: string,
  fix: string,
  heuristic = false,
): LintFinding {
  return { rule, severity, heuristic, title, explanation, fix };
}

export function lintXdmSchema(text: string): LintReport {
  const parsed = parseJsonWithLocation(text);
  if ("error" in parsed) {
    return {
      ok: false,
      parseError: parsed.error,
      experienceEvent: false,
      findings: [
        finding(
          "invalid-json",
          "error",
          "Invalid JSON",
          parsed.error,
          "Fix the JSON syntax at the reported line, then run the checker again.",
        ),
      ],
    };
  }
  if (!isObject(parsed.value)) {
    return {
      ok: false,
      parseError: "The JSON root must be an object.",
      experienceEvent: false,
      findings: [
        finding(
          "invalid-json",
          "error",
          "Schema root is not an object",
          "An XDM schema export is a JSON object with fields such as $id, title, and properties.",
          "Paste the schema object, not an array or a bare string.",
        ),
      ],
    };
  }

  const schema = parsed.value;
  const findings: LintFinding[] = [];
  const descriptors = descriptorsOf(schema);

  for (const key of ["$id", "title", "description"] as const) {
    if (!asString(schema[key]).trim()) {
      findings.push(
        finding(
          "required-metadata",
          "error",
          `Missing ${key}`,
          `The schema has no ${key}. AEP schema exports normally include $id, title, and description.`,
          `Add a non-empty ${key} before importing or sharing this schema.`,
        ),
      );
    }
  }

  if (isExperienceEvent(schema)) {
    const properties = propertyMap(schema);
    for (const key of ["_id", "timestamp"] as const) {
      if (!(key in properties)) {
        findings.push(
          finding(
            "experience-event-fields",
            "error",
            `ExperienceEvent schema is missing ${key}`,
            "This schema references the ExperienceEvent class, which requires _id and timestamp on the event.",
            `Add a ${key} property, or confirm the export includes inherited ExperienceEvent fields.`,
          ),
        );
      }
    }
  }

  const primary = descriptors.filter((descriptor) => {
    const type = asString(descriptor["@type"]).toLowerCase();
    return type.includes("identity") && descriptor["xdm:isPrimary"] === true;
  });
  const fieldPrimary: string[] = [];
  walkFields(schema, "", (name, field, path) => {
    if (field["xdm:isPrimary"] === true) fieldPrimary.push(path || name);
  });
  const primaryCount = primary.length + fieldPrimary.length;
  if (primaryCount === 0) {
    findings.push(
      finding(
        "primary-identity",
        "error",
        "No primary identity",
        "No identity descriptor or field is marked xdm:isPrimary. Profile schemas need one primary identity.",
        "Mark exactly one identity descriptor with xdm:isPrimary set to true.",
        true,
      ),
    );
  } else if (primaryCount > 1) {
    findings.push(
      finding(
        "primary-identity",
        "error",
        "More than one primary identity",
        `Found ${primaryCount} fields or descriptors marked as the primary identity.`,
        "Keep one primary identity and set xdm:isPrimary to false on the others.",
      ),
    );
  }

  for (const descriptor of descriptors) {
    const type = asString(descriptor["@type"]).toLowerCase();
    if (!type.includes("identity")) continue;
    const namespace = asString(descriptor["xdm:namespace"] ?? descriptor.namespace);
    if (!namespace.trim()) {
      findings.push(
        finding(
          "identity-namespace",
          "error",
          "Empty identity namespace",
          "An identity descriptor has an empty namespace code.",
          "Set xdm:namespace to the identity namespace code, such as Email or a custom code with no spaces.",
        ),
      );
    } else if (/\s/.test(namespace)) {
      findings.push(
        finding(
          "identity-namespace",
          "error",
          "Identity namespace contains spaces",
          `The namespace "${namespace}" contains a space. Namespace codes cannot contain spaces.`,
          "Replace the namespace with a code that has no spaces.",
        ),
      );
    }
  }

  const piiHits: string[] = [];
  const scanPii = (node: unknown) => {
    walkFields(node, "", (name, field, path) => {
      if (looksLikePii(name) && !hasUsageLabel(field, path, descriptors)) piiHits.push(path);
    });
  };
  scanPii(schema);
  for (const group of customGroups(schema)) scanPii(group.node);
  if (piiHits.length) {
    findings.push(
      finding(
        "pii-labels",
        "warning",
        "PII-like field names have no data usage label",
        `Heuristic match on field names: ${[...new Set(piiHits)].join(", ")}. This is a name check, not a classification of the data.`,
        "In AEP, apply DULE labels to these fields. This checker only reminds you; it does not read the live label catalog.",
        true,
      ),
    );
  }

  const deepPaths: string[] = [];
  const scanDepth = (node: unknown) => {
    walkFields(node, "", (_name, field, path, depth) => {
      if (depth > 4 && (field.type === "object" || isObject(field.properties))) deepPaths.push(path);
      if (depth > 4 && field.type !== "object" && !isObject(field.properties)) deepPaths.push(path);
    });
  };
  scanDepth(schema);
  for (const group of customGroups(schema)) scanDepth(group.node);
  if (deepPaths.length) {
    findings.push(
      finding(
        "nesting-depth",
        "warning",
        "Custom objects nested more than 4 levels deep",
        `Heuristic depth check found fields deeper than 4 levels: ${[...new Set(deepPaths)].slice(0, 8).join(", ")}.`,
        "Flatten custom objects so a field is at most 4 levels below the schema or field-group root.",
        true,
      ),
    );
  }

  const groups = customGroups(schema);
  const owners = new Map<string, string[]>();
  for (const group of groups) {
    for (const name of fieldNames(group.node)) {
      const list = owners.get(name) ?? [];
      list.push(group.name);
      owners.set(name, list);
    }
  }
  const duplicates = [...owners.entries()].filter(([, groupNames]) => new Set(groupNames).size > 1);
  if (duplicates.length) {
    findings.push(
      finding(
        "duplicate-fields",
        "error",
        "Duplicate field names across custom field groups",
        duplicates
          .map(([name, groupNames]) => `${name} appears in ${[...new Set(groupNames)].join(" and ")}`)
          .join(". "),
        "Rename the field in one group so each custom field name is unique across groups.",
        true,
      ),
    );
  }

  return {
    ok: findings.every((item) => item.severity !== "error"),
    parseError: null,
    experienceEvent: isExperienceEvent(schema),
    findings,
  };
}

export function lintMarkdown(report: LintReport) {
  const lines = ["# AEP XDM schema check", "", "Heuristic checks are labeled. This report was generated in the browser.", ""];
  if (report.parseError) lines.push(report.parseError, "");
  const groups: LintSeverity[] = ["error", "warning", "info"];
  for (const severity of groups) {
    const items = report.findings.filter((item) => item.severity === severity);
    if (!items.length) continue;
    lines.push(`## ${severity === "error" ? "Errors" : severity === "warning" ? "Warnings" : "Info"}`, "");
    for (const item of items) {
      lines.push(`- **${item.title}**${item.heuristic ? " (heuristic)" : ""}: ${item.explanation} Fix: ${item.fix}`);
    }
    lines.push("");
  }
  if (!report.findings.length) lines.push("No issues found by this v1 checker.", "");
  return lines.join("\n");
}

export const lintRuleIds = [
  "invalid-json",
  "required-metadata",
  "experience-event-fields",
  "primary-identity",
  "identity-namespace",
  "pii-labels",
  "nesting-depth",
  "duplicate-fields",
] as const;
