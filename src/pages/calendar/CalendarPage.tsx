import React, { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState([
    { id: '1', title: 'Confirmed: TechNova Pitch', date: new Date().toISOString().split('T')[0], color: '#10b981' },
    { id: '2', title: 'Availability Slot', date: new Date(Date.now() + 86400000).toISOString().split('T')[0], color: '#3b82f6' }
  ]);

  const [meetingRequests, setMeetingRequests] = useState([
    { id: 'req1', title: 'InnovateX Intro', date: new Date(Date.now() + 172800000).toISOString().split('T')[0], requester: 'Sarah Jenkins' },
    { id: 'req2', title: 'Due Diligence Sync', date: new Date(Date.now() + 259200000).toISOString().split('T')[0], requester: 'Michael Chen' }
  ]);

  const handleDateClick = (arg: { dateStr: string }) => {
    const action = prompt('Add Availability Slot? (Type "yes" or enter a title for a new meeting)');
    if (action) {
      const isSlot = action.toLowerCase() === 'yes';
      const title = isSlot ? 'Availability Slot' : action;
      const color = isSlot ? '#3b82f6' : '#8b5cf6';
      setEvents([...events, { id: Date.now().toString(), title, date: arg.dateStr, color }]);
    }
  };

  const handleAccept = (reqId: string) => {
    const request = meetingRequests.find(r => r.id === reqId);
    if (request) {
      setEvents([...events, { id: Date.now().toString(), title: `Confirmed: ${request.title}`, date: request.date, color: '#10b981' }]);
      setMeetingRequests(meetingRequests.filter(r => r.id !== reqId));
    }
  };

  const handleDecline = (reqId: string) => {
    setMeetingRequests(meetingRequests.filter(r => r.id !== reqId));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-gray-600">Manage your meetings and availability slots</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <Card>
            <CardBody>
              <div className="calendar-container">
                <FullCalendar
                  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                  initialView="dayGridMonth"
                  headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay',
                  }}
                  events={events}
                  dateClick={handleDateClick}
                  height="70vh"
                />
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-medium text-gray-900">Meeting Requests</h2>
            </CardHeader>
            <CardBody>
              {meetingRequests.length === 0 ? (
                <p className="text-sm text-gray-500">No pending requests.</p>
              ) : (
                <div className="space-y-4">
                  {meetingRequests.map(req => (
                    <div key={req.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-sm font-bold text-gray-900">{req.title}</p>
                          <p className="text-xs text-gray-600">from {req.requester}</p>
                        </div>
                      </div>
                      <div className="flex items-center text-xs text-gray-500 mb-3">
                        <Clock size={14} className="mr-1" /> {req.date}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="primary" size="sm" className="w-full justify-center" onClick={() => handleAccept(req.id)}>
                          <CheckCircle size={14} className="mr-1" /> Accept
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-center text-error-600 border-error-200 hover:bg-error-50" onClick={() => handleDecline(req.id)}>
                          <XCircle size={14} className="mr-1" /> Decline
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-medium text-gray-900">Legend</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-[#10b981]"></div> Confirmed Meeting
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-[#3b82f6]"></div> Availability Slot
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-[#8b5cf6]"></div> Other Event
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
