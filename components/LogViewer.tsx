
import React, { useState, useEffect, useMemo } from 'react';
import { AlertLog, AlertCode } from '../types';
import { ALERT_LOG_KEY } from '../constants';

interface LogViewerProps {
    currentDepartmentId: string;
}

const LogViewer: React.FC<LogViewerProps> = ({ currentDepartmentId }) => {
  const [logs, setLogs] = useState<AlertLog[]>([]);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const fetchLogs = () => {
    try {
      const logsRaw = localStorage.getItem(ALERT_LOG_KEY);
      const parsedLogs = logsRaw ? JSON.parse(logsRaw) : [];
      setLogs(parsedLogs);
    } catch (error) {
      console.error("Failed to parse logs from localStorage:", error);
      setLogs([]);
    }
  };

  useEffect(() => {
    fetchLogs();

    const handleStorageChange = () => {
      fetchLogs();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const toggleExpand = (logId: string) => {
    setExpandedLogId(expandedLogId === logId ? null : logId);
  }

  const memoizedLogs = useMemo(() => logs, [logs]);

  if (memoizedLogs.length === 0) {
    return (
      <div className="mt-4 p-8 text-center bg-white border rounded-lg shadow-sm">
        <p className="text-gray-500">Chưa có báo động nào được kích hoạt.</p>
      </div>
    );
  }

  return (
    <div className="mt-4 overflow-x-auto bg-white border rounded-lg shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Trạng Thái</th>
            <th scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Mã Code</th>
            <th scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Kích Hoạt Bởi</th>
            <th scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Thời Gian</th>
            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Chi Tiết</span></th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {memoizedLogs.map((log) => (
            <React.Fragment key={log.id}>
                <tr className={log.triggeredBy.id === currentDepartmentId ? 'bg-green-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                        {log.triggeredBy.id === currentDepartmentId ? 
                            <span className="inline-flex px-2 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full">Đã Gửi</span> : 
                            <span className="inline-flex px-2 text-xs font-semibold leading-5 text-yellow-800 bg-yellow-100 rounded-full">Đã Nhận</span>
                        }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`font-bold ${log.code === AlertCode.RED ? 'text-red-600' : 'text-blue-600'}`}>{log.code}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.triggeredBy.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(log.timestamp).toLocaleString('vi-VN')}</td>
                    <td className="px-6 py-4 text-sm font-medium text-right whitespace-nowrap">
                        <button onClick={() => toggleExpand(log.id)} className="text-indigo-600 hover:text-indigo-900">
                            {expandedLogId === log.id ? 'Ẩn' : 'Chi Tiết'}
                        </button>
                    </td>
                </tr>
                {expandedLogId === log.id && (
                    <tr>
                        <td colSpan={5} className="p-4 bg-gray-50">
                            <div className="p-4 bg-white rounded-md border">
                                <h4 className="font-semibold">Các Khoa/Phòng Được Thông Báo ({log.sentTo.length}):</h4>
                                <ul className="grid grid-cols-2 mt-2 text-sm text-gray-600 list-disc list-inside md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-1">
                                    {log.sentTo.map(dept => <li key={dept.id}>{dept.name}</li>)}
                                </ul>
                            </div>
                        </td>
                    </tr>
                )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LogViewer;
