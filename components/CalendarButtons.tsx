import Icon from "@/components/Icon";

// Add an interview to a calendar: 3 icon links in the same style as the social icons (Steve, 1st December 2026). Apple opens the calendar file
// (.ics), which also works in most other calendar apps; Google and Outlook open their own page with the details filled in. Used for the
// candidate and for the clinic, so both read the same.
export default function CalendarButtons({ fileHref, google, outlook }: { fileHref: string; google: string; outlook: string }) {
  return (
    <div className="calendarrow">
      <span className="calendarlabel">Add to calendar</span>
      <ul className="clinic-social">
        <li><a href={fileHref} title="Apple Calendar, or any calendar app (downloads a file)"><Icon name="apple" /><span className="sr">Apple Calendar, or any calendar app (downloads a file)</span></a></li>
        <li><a href={google} target="_blank" rel="noopener noreferrer" title="Google Calendar"><Icon name="google" /><span className="sr">Google Calendar (opens in a new tab)</span></a></li>
        <li><a href={outlook} target="_blank" rel="noopener noreferrer" title="Outlook"><Icon name="outlook" /><span className="sr">Outlook (opens in a new tab)</span></a></li>
      </ul>
    </div>
  );
}
