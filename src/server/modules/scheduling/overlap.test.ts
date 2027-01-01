import assert from "node:assert/strict";
import test from "node:test";
import postgres from "postgres";

test("confirmed bookings cannot occupy the same host range", async () => {
  const sql = postgres("postgres://avasara:avasara@127.0.0.1:5432/avasara_test", { max: 1 });
  await sql`delete from scheduling_bookings`;
  const start = "2027-01-04T13:30:00.000Z";
  const end = "2027-01-04T13:45:00.000Z";
  const occupiedEnd = "2027-01-04T14:15:00.000Z";
  await sql`
    insert into scheduling_bookings (
      id, event_type_id, starts_at, ends_at, occupied_start, occupied_end,
      invitee_name, invitee_email, location_type, cancel_token_hash, reschedule_token_hash
    ) values (
      'book_a', 'sched_evt_orderdesk_demo', ${start}, ${end}, ${start}, ${occupiedEnd},
      'One', 'one@example.com', 'google_meet', 'hash-a', 'rehash-a'
    )
  `;
  await assert.rejects(
    () => sql`
      insert into scheduling_bookings (
        id, event_type_id, starts_at, ends_at, occupied_start, occupied_end,
        invitee_name, invitee_email, location_type, cancel_token_hash, reschedule_token_hash
      ) values (
        'book_b', 'sched_evt_orderdesk_demo', '2027-01-04T14:00:00.000Z', '2027-01-04T14:15:00.000Z',
        '2027-01-04T14:00:00.000Z', '2027-01-04T14:45:00.000Z',
        'Two', 'two@example.com', 'google_meet', 'hash-b', 'rehash-b'
      )
    `,
  );
  await sql`delete from scheduling_bookings`;
  await sql.end();
});
