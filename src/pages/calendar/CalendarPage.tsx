import React, { useState } from 'react';
import { Calendar, Clock, Plus, Check, X, Video, User } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';

interface TimeSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

interface MeetingRequest {
  id: string;
  from: string;
  fromName: string;
  fromAvatar: string;
  to: string;
  date: string;
  startTime: string;
  endTime: string;
  title: string;
  status: 'pending' | 'accepted' | 'declined';
  type: 'video' | 'in-person';
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const initialSlots: TimeSlot[] = [
  { id: 's1', date: '2026-04-07', startTime: '09:00', endTime: '10:00', available: true },
  { id: 's2', date: '2026-04-07', startTime: '14:00', endTime: '15:00', available: true },
  { id: 's3', date: '2026-04-09', startTime: '10:00', endTime: '11:00', available: true },
  { id: 's4', date: '2026-04-10', startTime: '15:00', endTime: '16:00', available: true },
];

const initialRequests: MeetingRequest[] = [
  {
    id: 'r1', from: 'i1', fromName: 'Michael Chen', fromAvatar: 'https://ui-avatars.com/api/?name=Michael+Chen&background=2563EB&color=fff',
    to: 'e1', date: '2026-04-07', startTime: '09:00', endTime: '10:00',
    title: 'Investment Discussion – TechWave', status: 'pending', type: 'video'
  },
  {
    id: 'r2', from: 'i2', fromName: 'Sarah Williams', fromAvatar: 'https://ui-avatars.com/api/?name=Sarah+Williams&background=0D9488&color=fff',
    to: 'e1', date: '2026-04-09', startTime: '10:00', endTime: '11:00',
    title: 'Series A Funding Review', status: 'accepted', type: 'video'
  },
  {
    id: 'r3', from: 'e1', fromName: 'Alex Rivera', fromAvatar: 'https://ui-avatars.com/api/?name=Alex+Rivera&background=D97706&color=fff',
    to: 'i1', date: '2026-04-10', startTime: '15:00', endTime: '16:00',
    title: 'Pitch Deck Walkthrough', status: 'pending', type: 'video'
  },
];

export const CalendarPage: React.FC = () => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 1)); // April 2026
  const [slots, setSlots] = useState<TimeSlot[]>(initialSlots);
  const [requests, setRequests] = useState<MeetingRequest[]>(initialRequests);
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [newSlot, setNewSlot] = useState({ date: '', startTime: '09:00', endTime: '10:00' });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getDateStr = (day: number) => `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;

  const getSlotsForDate = (dateStr: string) => slots.filter(s => s.date === dateStr);
  const getMeetingsForDate = (dateStr: string) => requests.filter(r => r.date === dateStr && r.status === 'accepted');

  const handleAddSlot = () => {
    if (!newSlot.date) return;
    const slot: TimeSlot = {
      id: `s${Date.now()}`, date: newSlot.date,
      startTime: newSlot.startTime, endTime: newSlot.endTime, available: true
    };
    setSlots(prev => [...prev, slot]);
    setShowAddSlot(false);
    setNewSlot({ date: '', startTime: '09:00', endTime: '10:00' });
  };

  const handleRequest = (id: string, action: 'accepted' | 'declined') => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: action } : r));
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const confirmedMeetings = requests.filter(r => r.status === 'accepted');

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) calendarCells.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarCells.push(i);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meeting Calendar</h1>
          <p className="text-gray-600">Manage your availability and schedule meetings</p>
        </div>
        <Button leftIcon={<Plus size={18} />} onClick={() => setShowAddSlot(true)}>
          Add Availability
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Calendar size={20} className="text-primary-600" />
                  {MONTHS[month]} {year}
                </h2>
                <div className="flex gap-2">
                  <button onClick={prevMonth} className="p-1 rounded hover:bg-gray-100 text-gray-600">‹</button>
                  <button onClick={nextMonth} className="p-1 rounded hover:bg-gray-100 text-gray-600">›</button>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAYS.map(d => (
                  <div key={d} className="text-center text-xs font-semibold text-gray-500 py-1">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calendarCells.map((day, idx) => {
                  if (!day) return <div key={idx} />;
                  const dateStr = getDateStr(day);
                  const daySlots = getSlotsForDate(dateStr);
                  const dayMeetings = getMeetingsForDate(dateStr);
                  const isSelected = selectedDate === dateStr;
                  const today = new Date();
                  const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                      className={`relative min-h-[60px] p-1 rounded-lg border text-left transition-all ${
                        isSelected ? 'border-primary-500 bg-primary-50' :
                        isToday ? 'border-primary-300 bg-primary-50/50' :
                        'border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <span className={`text-sm font-medium ${isToday ? 'text-primary-700' : 'text-gray-700'}`}>{day}</span>
                      {daySlots.length > 0 && (
                        <div className="mt-1">
                          <span className="inline-block w-2 h-2 rounded-full bg-green-400" title="Available slots" />
                        </div>
                      )}
                      {dayMeetings.length > 0 && (
                        <div className="mt-0.5">
                          <span className="inline-block w-2 h-2 rounded-full bg-primary-500" title="Confirmed meeting" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex gap-4 mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400 inline-block" /> Available
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-500 inline-block" /> Confirmed
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Selected date details */}
          {selectedDate && (
            <Card className="mt-4">
              <CardHeader>
                <h3 className="font-semibold text-gray-900">
                  {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </h3>
              </CardHeader>
              <CardBody>
                {getSlotsForDate(selectedDate).length === 0 && getMeetingsForDate(selectedDate).length === 0 ? (
                  <p className="text-gray-500 text-sm">No slots or meetings for this day.</p>
                ) : (
                  <div className="space-y-2">
                    {getSlotsForDate(selectedDate).map(slot => (
                      <div key={slot.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-green-600" />
                          <span className="text-sm font-medium text-green-800">{slot.startTime} – {slot.endTime}</span>
                          <Badge variant="success" size="sm">Available</Badge>
                        </div>
                        <button onClick={() => setSlots(prev => prev.filter(s => s.id !== slot.id))}
                          className="text-gray-400 hover:text-red-500 text-xs">Remove</button>
                      </div>
                    ))}
                    {getMeetingsForDate(selectedDate).map(meeting => (
                      <div key={meeting.id} className="flex items-center gap-3 p-3 bg-primary-50 rounded-lg border border-primary-200">
                        <Video size={16} className="text-primary-600" />
                        <div>
                          <p className="text-sm font-medium text-primary-800">{meeting.title}</p>
                          <p className="text-xs text-primary-600">{meeting.startTime} – {meeting.endTime} · with {meeting.fromName}</p>
                        </div>
                        <Badge variant="primary" size="sm" className="ml-auto">Confirmed</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          )}
        </div>

        {/* Sidebar: Requests + Confirmed */}
        <div className="space-y-4">
          {/* Pending Requests */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Clock size={18} className="text-accent-500" />
                Meeting Requests
                {pendingRequests.length > 0 && (
                  <span className="ml-auto bg-accent-100 text-accent-700 text-xs font-bold px-2 py-0.5 rounded-full">
                    {pendingRequests.length}
                  </span>
                )}
              </h3>
            </CardHeader>
            <CardBody>
              {pendingRequests.length === 0 ? (
                <p className="text-gray-500 text-sm">No pending requests.</p>
              ) : (
                <div className="space-y-3">
                  {pendingRequests.map(req => (
                    <div key={req.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-2 mb-2">
                        <img src={req.fromAvatar} alt={req.fromName} className="w-8 h-8 rounded-full" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{req.fromName}</p>
                          <p className="text-xs text-gray-500">{req.date} · {req.startTime}–{req.endTime}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mb-3">{req.title}</p>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleRequest(req.id, 'accepted')}
                          leftIcon={<Check size={14} />} className="flex-1">
                          Accept
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleRequest(req.id, 'declined')}
                          leftIcon={<X size={14} />} className="flex-1 !border-red-300 !text-red-600 hover:!bg-red-50">
                          Decline
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Confirmed Meetings */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Video size={18} className="text-primary-600" />
                Upcoming Meetings
              </h3>
            </CardHeader>
            <CardBody>
              {confirmedMeetings.length === 0 ? (
                <p className="text-gray-500 text-sm">No confirmed meetings.</p>
              ) : (
                <div className="space-y-3">
                  {confirmedMeetings.map(meeting => (
                    <div key={meeting.id} className="p-3 bg-primary-50 rounded-lg border border-primary-100">
                      <p className="text-sm font-semibold text-primary-800">{meeting.title}</p>
                      <p className="text-xs text-primary-600 mt-1">{meeting.date}</p>
                      <p className="text-xs text-primary-600">{meeting.startTime} – {meeting.endTime}</p>
                      <div className="mt-2 flex items-center gap-1">
                        <User size={12} className="text-primary-400" />
                        <span className="text-xs text-primary-600">{meeting.fromName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Add Slot Modal */}
      {showAddSlot && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Add Availability Slot</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input type="date" value={newSlot.date}
                  onChange={e => setNewSlot(p => ({ ...p, date: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input type="time" value={newSlot.startTime}
                    onChange={e => setNewSlot(p => ({ ...p, startTime: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input type="time" value={newSlot.endTime}
                    onChange={e => setNewSlot(p => ({ ...p, endTime: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button onClick={handleAddSlot} className="flex-1">Save Slot</Button>
              <Button variant="outline" onClick={() => setShowAddSlot(false)} className="flex-1">Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
