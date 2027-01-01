export const cleanExperienceEventSample = {
  $id: "https://example.com/schemas/storefront-event",
  title: "Storefront experience event",
  description: "Synthetic ExperienceEvent schema used by the Avasara Lab linter sample.",
  type: "object",
  "meta:class": "https://ns.adobe.com/xdm/context/experienceevent",
  allOf: [{ $ref: "https://ns.adobe.com/xdm/context/experienceevent" }],
  properties: {
    _id: { type: "string", title: "Identifier" },
    timestamp: { type: "string", format: "date-time", title: "Timestamp" },
    eventType: { type: "string", title: "Event type" },
    commerce: {
      type: "object",
      properties: {
        order: {
          type: "object",
          properties: {
            purchaseID: { type: "string", title: "Purchase ID" },
          },
        },
      },
    },
  },
  "meta:descriptors": [
    {
      "@type": "xdm:descriptorIdentity",
      "xdm:sourceProperty": "/_id",
      "xdm:namespace": "ECID",
      "xdm:isPrimary": true,
    },
  ],
} as const;

export const flawedProfileSample = {
  title: "Customer profile",
  type: "object",
  "meta:class": "https://ns.adobe.com/xdm/context/profile",
  allOf: [{ $ref: "https://ns.adobe.com/xdm/context/profile" }],
  definitions: {
    loyaltyGroup: {
      type: "object",
      properties: {
        loyaltyId: { type: "string", title: "Loyalty ID" },
        email: { type: "string", title: "Email" },
      },
    },
    contactGroup: {
      type: "object",
      properties: {
        loyaltyId: { type: "string", title: "Loyalty ID duplicate" },
        phone: { type: "string", title: "Phone" },
        nested: {
          type: "object",
          properties: {
            level2: {
              type: "object",
              properties: {
                level3: {
                  type: "object",
                  properties: {
                    level4: {
                      type: "object",
                      properties: {
                        level5: { type: "string", title: "Too deep" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  properties: {
    person: {
      type: "object",
      properties: {
        name: { type: "string" },
      },
    },
  },
  "meta:descriptors": [
    {
      "@type": "xdm:descriptorIdentity",
      "xdm:sourceProperty": "/loyaltyId",
      "xdm:namespace": "Loyalty ID",
      "xdm:isPrimary": true,
    },
    {
      "@type": "xdm:descriptorIdentity",
      "xdm:sourceProperty": "/email",
      "xdm:namespace": "",
      "xdm:isPrimary": true,
    },
  ],
} as const;

export function sampleJson(sample: unknown) {
  return JSON.stringify(sample, null, 2);
}
