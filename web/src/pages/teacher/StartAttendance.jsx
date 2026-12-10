import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSession } from '../../api/attendance';

export default function StartAttendance() {
  const [course, setCourse] = useState('Programming');
  const [section, setSection] = useState('A');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const nav = useNavigate();

  const start = async () => {
    await createSession({ course, section, date });
    nav('/teacher/live');
  };

  return (
    <div>
      <h1 className='text-2xl font-bold mb-4'>Start Attendance</h1>
      <input value={course} onChange={e => setCourse(e.target.value)} className='border rounded px-3 py-2 mb-2 w-full'/>
      <input value={section} onChange={e => setSection(e.target.value)} className='border rounded px-3 py-2 mb-2 w-full'/>
      <input type='date' value={date} onChange={e => setDate(e.target.value)} className='border rounded px-3 py-2 mb-2 w-full'/>
      <button onClick={start} className='bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition cursor-pointer'>Start</button>
    </div>
  )
}
