import React from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import { format } from 'date-fns';

interface LeaveCalendarProps {
  events: {
    id: string;
    title: string;
    start: string;
    end: string;
    backgroundColor?: string;
  }[];
}

const LeaveCalendar: React.FC<LeaveCalendarProps> = ({ events }) => {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <FullCalendar
        plugins={[dayGridPlugin]}
        initialView="dayGridMonth"
        events={events}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth'
        }}
        height="auto"
        eventContent={(eventInfo: any) => (
          <div className="p-1 text-xs">
            <div className="font-semibold">{eventInfo.event.title}</div>
            <div>
              {format(eventInfo.event.start!, 'MMM d')} - {format(eventInfo.event.end!, 'MMM d')}
            </div>
          </div>
        )}
      />
    </div>
  );
};

export default LeaveCalendar;