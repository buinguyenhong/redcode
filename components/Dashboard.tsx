import React, { useState, useCallback, useEffect } from 'react';
import { Department, AlertCode, AlertLog, SoundOption } from '../types';
import { DEPARTMENTS, ALERT_LOG_KEY, RED_CODE_SOUND_PREFERENCE_KEY, BLUE_CODE_SOUND_PREFERENCE_KEY, SOUND_OPTIONS_MAP } from '../constants';
import LogViewer from './LogViewer';
import AlertModal from './AlertModal';

interface DashboardProps {
  department: Department;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ department, onLogout }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeAlert, setActiveAlert] = useState<AlertLog | null>(null);
  const [redSound, setRedSound] = useState<SoundOption>('voice');
  const [blueSound, setBlueSound] = useState<SoundOption>('voice');

  useEffect(() => {
    const savedRedSound = localStorage.getItem(RED_CODE_SOUND_PREFERENCE_KEY) as SoundOption;
    const savedBlueSound = localStorage.getItem(BLUE_CODE_SOUND_PREFERENCE_KEY) as SoundOption;
    if (savedRedSound) setRedSound(savedRedSound);
    if (savedBlueSound) setBlueSound(savedBlueSound);
  }, []);

  const handleRedSoundChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSound = e.target.value as SoundOption;
    setRedSound(newSound);
    localStorage.setItem(RED_CODE_SOUND_PREFERENCE_KEY, newSound);
  };

  const handleBlueSoundChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSound = e.target.value as SoundOption;
    setBlueSound(newSound);
    localStorage.setItem(BLUE_CODE_SOUND_PREFERENCE_KEY, newSound);
  };

  const triggerAlert = useCallback(async (code: AlertCode) => {
    if (isSubmitting) return;

    const confirmation = window.confirm(`Bạn có chắc chắn muốn kích hoạt ${code} không? Thao tác này sẽ thông báo cho tất cả các khoa phòng.`);
    if (!confirmation) return;

    setIsSubmitting(true);

    const newAlert: AlertLog = {
      id: `alert-${Date.now()}`,
      timestamp: Date.now(),
      code: code,
      triggeredBy: department,
      sentTo: DEPARTMENTS.filter(d => d.id !== department.id),
    };

    try {
      const existingLogsRaw = localStorage.getItem(ALERT_LOG_KEY);
      const existingLogs: AlertLog[] = existingLogsRaw ? JSON.parse(existingLogsRaw) : [];
      const updatedLogs = [newAlert, ...existingLogs];
      localStorage.setItem(ALERT_LOG_KEY, JSON.stringify(updatedLogs));

      window.dispatchEvent(new Event('storage'));
      
    } catch (error) {
      console.error("Failed to save alert log:", error);
      alert("Lỗi: Không thể kích hoạt báo động.");
    } finally {
      setTimeout(() => setIsSubmitting(false), 3000);
    }
  }, [department, isSubmitting]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent | Event) => {
      if ('key' in event && event.key !== null && event.key !== ALERT_LOG_KEY) {
        return;
      }

      const logsRaw = localStorage.getItem(ALERT_LOG_KEY);
      if (logsRaw) {
        const logs: AlertLog[] = JSON.parse(logsRaw);
        if (logs.length > 0) {
          const latestAlert = logs[0];
          if (latestAlert.triggeredBy.id !== department.id) {
            setActiveAlert(latestAlert);
          }
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [department.id]);

  const closeAlertModal = () => {
    setActiveAlert(null);
  }

  return (
    <div className="flex flex-col h-screen">
      {activeAlert && <AlertModal alert={activeAlert} onClose={closeAlertModal} />}
      <header className="flex items-center justify-between p-4 bg-white border-b shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Bảng Điều Khiển Báo Động</h1>
          <p className="text-sm text-gray-500">Đăng nhập với tư cách: <span className="font-semibold">{department.name}</span></p>
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-2 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
        >
          Đăng Xuất
        </button>
      </header>
      
      <main className="flex flex-col flex-1 p-4 overflow-y-auto md:p-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <button
            onClick={() => triggerAlert(AlertCode.RED)}
            disabled={isSubmitting}
            className="flex flex-col items-center justify-center p-12 text-white transition-transform transform bg-red-600 rounded-lg shadow-lg hover:scale-105 hover:bg-red-700 disabled:bg-red-400 disabled:cursor-not-allowed disabled:scale-100"
          >
            <span className="text-4xl font-extrabold tracking-wider">{AlertCode.RED}</span>
            <span className="mt-2 text-lg">KÍCH HOẠT BÁO ĐỘNG</span>
          </button>
          <button
            onClick={() => triggerAlert(AlertCode.BLUE)}
            disabled={isSubmitting}
            className="flex flex-col items-center justify-center p-12 text-white transition-transform transform bg-blue-600 rounded-lg shadow-lg hover:scale-105 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed disabled:scale-100"
          >
            <span className="text-4xl font-extrabold tracking-wider">{AlertCode.BLUE}</span>
            <span className="mt-2 text-lg">KÍCH HOẠT BÁO ĐỘNG</span>
          </button>
        </div>

        <div className="mt-12 p-6 bg-white border rounded-lg shadow-sm">
            <h2 className="text-xl font-bold text-gray-700">Cài Đặt Âm Thanh Cảnh Báo</h2>
            <p className="mt-1 text-sm text-gray-500">Tùy chỉnh âm thanh bạn nghe thấy khi có cảnh báo mới.</p>
            <div className="grid grid-cols-1 gap-6 mt-6 sm:grid-cols-2">
                <div>
                    <label htmlFor="red-sound" className="block text-sm font-medium text-gray-700">Âm thanh {AlertCode.RED}</label>
                    <select id="red-sound" value={redSound} onChange={handleRedSoundChange} className="block w-full p-2 mt-1 text-base border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm">
                        {Object.entries(SOUND_OPTIONS_MAP).map(([key, value]) => (
                            <option key={key} value={key}>{value}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="blue-sound" className="block text-sm font-medium text-gray-700">Âm thanh {AlertCode.BLUE}</label>
                    <select id="blue-sound" value={blueSound} onChange={handleBlueSoundChange} className="block w-full p-2 mt-1 text-base border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                        {Object.entries(SOUND_OPTIONS_MAP).map(([key, value]) => (
                            <option key={key} value={key}>{value}</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>

        <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-700">Nhật Ký Báo Động</h2>
            <p className="mt-1 text-sm text-gray-500">Lịch sử tất cả các báo động đã được kích hoạt trong toàn bệnh viện.</p>
            <LogViewer currentDepartmentId={department.id} />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
