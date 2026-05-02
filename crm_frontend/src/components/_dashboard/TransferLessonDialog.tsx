import { useState } from 'react';
import { Calendar, Clock, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { BiTransfer } from 'react-icons/bi';

interface TransferLessonModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const TransferLessonModal = ({ isOpen, setIsOpen }: TransferLessonModalProps) => {
  const [selectedDate, setSelectedDate] = useState('8 avgust, 2025');
  const [selectedTime, setSelectedTime] = useState('11:00');
  const [selectedRoom, setSelectedRoom] = useState('Xona 4');

  const dates = [
    '7 avgust, 2025',
    '8 avgust, 2025',
    '9 avgust, 2025',
    '10 avgust, 2025',
    '11 avgust, 2025',
  ];

  const times = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  ];

  const rooms = [
    'Xona 1', 'Xona 2', 'Xona 3', 'Xona 4', 'Xona 5',
    'Xona 6', 'Xona 7', 'Xona 8', 'Xona 9',
  ];

  const handleTransfer = () => {
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent showCloseButton={false} className="sm:max-w-[500px] bg-white rounded-3xl p-0 gap-0">
        {/* Header */}
        <DialogHeader className="p-6 pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 shadow-md rounded-2xl flex items-center justify-center">
                <BiTransfer className="w-8 h-8 text-gray-700" />
              </div>
            </div>
             <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
          </div>
          <DialogTitle className="text-2xl font-semibold text-gray-900 mt-4">
            Darsni ko'chirish
          </DialogTitle>
          <p className="text-sm text-gray-500 mt-2">
            Your new project has been created. Invite colleagues to collaborate on this project.
          </p>
        </DialogHeader>

        {/* Content */}
        <div className="px-6 pb-6 space-y-5">
          {/* Vaqt Label */}
          <div>
            <label className="text-sm font-medium text-gray-700">Vaqt</label>
          </div>

          {/* Date Select */}
          <Select value={selectedDate} onValueChange={setSelectedDate}>
            <SelectTrigger className="w-full h-14 rounded-[10px] border-gray-200 bg-gray-50">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-500" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              {dates.map((date) => (
                <SelectItem key={date} value={date}>
                  {date}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Time Select */}
          <Select value={selectedTime} onValueChange={setSelectedTime}>
            <SelectTrigger className="w-full h-14 rounded-[10px] border-gray-200 bg-gray-50">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gray-500" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              {times.map((time) => (
                <SelectItem key={time} value={time}>
                  {time}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Warning Text */}
          <p className="text-sm text-gray-600">
            Darsni 10 kundan ko'pga ko'chirib bo'lmaydi.
          </p>

          {/* Xona Label */}
          <div>
            <label className="text-sm font-medium text-gray-700">Xona</label>
          </div>

          {/* Room Select */}
          <Select value={selectedRoom} onValueChange={setSelectedRoom}>
            <SelectTrigger className="w-full h-14 rounded-[10px] border-gray-200 bg-gray-50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {rooms.map((room) => (
                <SelectItem key={room} value={room}>
                  {room}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setIsOpen(false)}
              className="flex-1 h-12 rounded-[10px] border-2 border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleTransfer}
              className="flex-1 h-12 rounded-[10px] bg-main text-white font-medium hover:bg-main/80 transition-colors"
            >
              Ko'chirish
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TransferLessonModal;