import Icon from "@/components/Icon";

// Add an interview to a calendar: 3 small buttons, each a calendar glyph beside the calendar's name (Steve, 1st December 2026). Apple opens the
// calendar file (.ics), which also works in most other calendar apps and in iCloud; Google and Outlook open their own page with the details
// filled in. Used for the candidate and for the clinic, so both read the same.
export default function CalendarButtons({ fileHref, google, outlook }: { fileHref: string; google: string; outlook: string }) {
  return (
    <div className="calendarrow">
      <span className="calendarlabel">Add to calendar</span>
      <span className="calendarbtns">
        <a className="btn sm ghost" href={fileHref} title="Downloads a file that works in Apple Calendar (iCloud) and most other calendar apps"><Icon name="calendar" /> Apple<span className="sr"> Calendar, or any calendar app (downloads a file)</span></a>
        <a className="btn sm ghost" href={google} target="_blank" rel="noopener noreferrer"><Icon name="calendar" /> Google<span className="sr"> Calendar (opens in a new tab)</span></a>
        <a className="btn sm ghost" href={outlook} target="_blank" rel="noopener noreferrer"><Icon name="calendar" /> Outlook<span className="sr"> (opens in a new tab)</span></a>
      </span>
    </div>
  );
}
