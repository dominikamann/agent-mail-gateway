import { describe, expect, it } from 'vitest';
import { parseIcs } from '../../src/calendar/parse-ics.js';

describe('parseIcs nested components', () => {
  it('does not let a VALARM reminder overwrite the event fields', () => {
    // The shape Google Calendar / Outlook send: the event description comes
    // first, then a display alarm carrying its own DESCRIPTION.
    const parsed = parseIcs(
      [
        'BEGIN:VCALENDAR',
        'METHOD:REQUEST',
        'BEGIN:VEVENT',
        'UID:evt-1',
        'SUMMARY:Quarterly review',
        'DESCRIPTION:Bring the Q3 numbers.',
        'DTSTART:20261010T120000Z',
        'DTEND:20261010T130000Z',
        'ORGANIZER:mailto:boss@example.com',
        'ATTENDEE;PARTSTAT=NEEDS-ACTION:mailto:agent@example.com',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'DESCRIPTION:This is an event reminder',
        'TRIGGER:-PT15M',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n'),
    );
    expect(parsed?.title).toBe('Quarterly review');
    expect(parsed?.description).toBe('Bring the Q3 numbers.');
    expect(parsed?.attendees).toEqual([{ email: 'agent@example.com', status: 'needs-action' }]);
  });

  it('ignores SUMMARY, DESCRIPTION and ATTENDEE of an email-action alarm', () => {
    const parsed = parseIcs(
      [
        'BEGIN:VCALENDAR',
        'BEGIN:VEVENT',
        'UID:evt-2',
        'SUMMARY:Dentist',
        'DTSTART:20261010T120000Z',
        'BEGIN:VALARM',
        'ACTION:EMAIL',
        'SUMMARY:Reminder: Dentist',
        'DESCRIPTION:Your appointment starts soon',
        'ATTENDEE:mailto:someone-else@example.com',
        'TRIGGER:-PT1H',
        'END:VALARM',
        'LOCATION:Clinic',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n'),
    );
    expect(parsed?.title).toBe('Dentist');
    expect(parsed?.description).toBeNull();
    expect(parsed?.attendees).toEqual([]);
    // Event properties after the alarm are still read.
    expect(parsed?.location).toBe('Clinic');
  });

  it('still reads the event when the alarm is never closed', () => {
    const parsed = parseIcs(
      [
        'BEGIN:VCALENDAR',
        'BEGIN:VEVENT',
        'UID:evt-3',
        'SUMMARY:Dentist',
        'DTSTART:20261010T120000Z',
        'BEGIN:VALARM',
        'SUMMARY:Reminder: Dentist',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n'),
    );
    expect(parsed?.title).toBe('Dentist');
  });
});
