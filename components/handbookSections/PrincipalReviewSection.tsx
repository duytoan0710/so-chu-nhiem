import React, { useState } from 'react';
import { Handbook, PrincipalSignature, UserRole } from '../../types';
import { CheckCircleIcon, ClockIcon, ChevronDownIcon, EditIcon, SaveIcon, CreateIcon, SignatureIcon } from '../icons';

interface Props {
  handbook: Handbook;
  onUpdate: (updatedHandbook: Handbook) => void;
  role: UserRole;
}

const Section: React.FC<{ title: string; children: React.ReactNode; }> = ({ title, children }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
      <div className="w-full relative flex justify-between items-center text-left bg-gradient-to-r from-sky-600 to-sky-700 text-white px-6 sm:px-8 py-3">
        <h2 className="text-lg font-bold uppercase tracking-wide flex-1">{title}</h2>
      </div>
      <div className="p-6 sm:p-8">
            {children}
      </div>
    </div>
  );
};


const SignatureStepCard: React.FC<{
  step: number;
  title: string;
  status: 'completed' | 'pending' | 'waiting';
  timestamp: string | null;
  children: React.ReactNode;
}> = ({ step, title, status, timestamp, children }) => {
  const statusConfig = {
    completed: { text: 'Đã hoàn thành', icon: CheckCircleIcon, iconClass: 'text-green-500', textClass: 'text-green-600' },
    pending: { text: 'Chờ xử lý', icon: ClockIcon, iconClass: 'text-amber-500', textClass: 'text-amber-600' },
    waiting: { text: 'Chưa tới lượt', icon: ClockIcon, iconClass: 'text-slate-400', textClass: 'text-slate-500' },
  };
  const config = statusConfig[status];

  return (
    <div className="flex-1 p-4 bg-white rounded-lg border border-slate-200 flex flex-col min-h-[160px]">
      <div className="text-center mb-3">
        <h4 className="font-bold text-slate-700 text-sm uppercase tracking-wider">{step}. {title}</h4>
        <div className={`flex items-center justify-center gap-1.5 text-xs font-semibold mt-1 ${config.textClass}`}>
          <config.icon className={`w-4 h-4 ${config.iconClass}`} />
          <span>{config.text}</span>
        </div>
        {timestamp && <p className="text-xs text-slate-400 mt-1">{timestamp}</p>}
      </div>
      <div className="mt-auto flex flex-col items-center justify-center gap-2 pt-3 border-t border-slate-200 min-h-[44px]">
        {children}
      </div>
    </div>
  );
};


const PrincipalReviewSection: React.FC<Props> = ({ handbook, onUpdate, role }) => {
  const [openMonthIndex, setOpenMonthIndex] = useState<number | null>(null);
  const [editingComment, setEditingComment] = useState<{index: number, text: string} | null>(null);

  const handleUpdateSignature = (index: number, updatedSignature: Partial<PrincipalSignature>) => {
    const newSignatures = handbook.principalSignatures.map((sig, i) => 
        i === index ? { ...sig, ...updatedSignature } : sig
    );
    onUpdate({ ...handbook, principalSignatures: newSignatures });
  };
  
  const handleGenerateXml = (index: number) => {
    handleUpdateSignature(index, { xmlGeneratedAt: new Date().toISOString() });
  };
  
  const handleSign = (index: number, signer: 'principal' | 'clerk') => {
    if (signer === 'principal' && handbook.principalSignatures[index].principalStatus === 'pending') {
        handleUpdateSignature(index, { principalStatus: 'signed', principalSignedAt: new Date().toISOString() });
    } else if (signer === 'clerk' && handbook.principalSignatures[index].principalStatus === 'signed' && handbook.principalSignatures[index].clerkStatus === 'pending') {
        handleUpdateSignature(index, { clerkStatus: 'signed', clerkSignedAt: new Date().toISOString() });
    }
  };

  const startEditComment = (index: number) => {
    setEditingComment({ index, text: handbook.principalSignatures[index].comment });
  };

  const saveEditComment = () => {
    if (editingComment) {
      handleUpdateSignature(editingComment.index, { comment: editingComment.text });
      setEditingComment(null);
    }
  };
  
  const cancelEditComment = () => {
    setEditingComment(null);
  };
  
  const handleCommentChange = (text: string) => {
    if (editingComment) {
        setEditingComment({ ...editingComment, text });
    }
  };
  
  const formatTimestamp = (isoString: string | null) => {
    if (!isoString) return null;
    return new Date(isoString).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
  };

  return (
    <div className="printable-section">
      <Section title="Hiệu trưởng kiểm tra và ký duyệt">
        <div className="space-y-4">
            {handbook.principalSignatures.map((sig, idx) => {
                const isOpen = openMonthIndex === idx;
                const isTeacherDone = !!sig.xmlGeneratedAt;
                const isPrincipalDone = sig.principalStatus === 'signed';
                const isClerkDone = sig.clerkStatus === 'signed';

                return (
                    <div key={idx} className="bg-slate-50 rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        <div 
                            className={`flex justify-between items-center p-4 cursor-pointer group transition-colors ${isOpen ? 'bg-sky-100' : 'bg-white hover:bg-sky-50'}`}
                            onClick={() => setOpenMonthIndex(isOpen ? null : idx)}
                            aria-expanded={isOpen}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setOpenMonthIndex(isOpen ? null : idx); }}
                        >
                            <h3 className="text-lg font-bold text-slate-800 group-hover:text-sky-700 transition">Tháng {sig.month}/{sig.year}</h3>
                            <div className="flex items-center gap-2 text-slate-500 group-hover:text-sky-700">
                                <span className="text-xs font-medium uppercase hidden sm:inline">{isOpen ? 'Thu gọn' : 'Mở rộng'}</span>
                                <ChevronDownIcon className={`w-6 h-6 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                            </div>
                        </div>

                        <div className={`transition-all duration-500 ease-in-out grid ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <div className="overflow-hidden">
                                <div className="p-4 border-t border-slate-200">
                                    <div className="mb-6 text-sm">
                                        <span className="font-semibold text-slate-600">Nhận xét của Hiệu trưởng:</span>
                                        {editingComment?.index === idx ? (
                                        <div className="mt-2">
                                            <textarea 
                                            value={editingComment.text}
                                            onChange={(e) => handleCommentChange(e.target.value)}
                                            placeholder="Hiệu trưởng nhập nhận xét..."
                                            className="w-full text-sm p-2 border rounded bg-slate-50 min-h-[80px]"
                                            autoFocus
                                            />
                                            <div className="flex gap-2 mt-2">
                                            <button onClick={saveEditComment} className="px-3 py-1 bg-sky-600 text-white font-semibold rounded-md text-xs hover:bg-sky-700">Lưu</button>
                                            <button onClick={cancelEditComment} className="px-3 py-1 bg-slate-100 text-slate-700 font-semibold rounded-md text-xs hover:bg-slate-200">Hủy</button>
                                            </div>
                                        </div>
                                        ) : (
                                        <div className="relative mt-2">
                                            <div className={`whitespace-pre-wrap px-4 py-3 rounded-lg border transition-colors ${
                                                !sig.comment
                                                ? 'bg-slate-50 border-slate-200 text-slate-500 italic flex items-center justify-center'
                                                : 'bg-slate-50 border-slate-300 text-slate-800'
                                            }`}>
                                                {sig.comment || 'Chưa có nhận xét'}
                                            </div>
                                            {!isPrincipalDone && role === 'principal' && (
                                            <button onClick={() => startEditComment(idx)} className="absolute top-1/2 right-3 -translate-y-1/2 p-1.5 text-slate-500 hover:text-sky-600 bg-white hover:bg-slate-200/60 rounded-full transition-colors shadow-sm" aria-label="Chỉnh sửa nhận xét">
                                                <EditIcon className="w-5 h-5" />
                                            </button>
                                            )}
                                        </div>
                                        )}
                                    </div>

                                    <div>
                                        <h4 className="text-lg font-bold text-sky-700 uppercase text-center mb-4 tracking-wider">Quy trình ký duyệt</h4>
                                        <div className="flex flex-col md:flex-row items-center gap-4">
                                            <SignatureStepCard step={1} title="GVCN TẠO FILE KÝ SỐ" status={isTeacherDone ? 'completed' : 'pending'} timestamp={formatTimestamp(sig.xmlGeneratedAt)}>
                                                {!isTeacherDone ? (
                                                    <button onClick={() => handleGenerateXml(idx)} disabled={role !== 'teacher'} className="flex items-center gap-2 px-3 py-1.5 bg-sky-600 text-white font-semibold rounded-md text-sm hover:bg-sky-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed">
                                                        <CreateIcon className="w-4 h-4" />
                                                        <span>Tạo file XML</span>
                                                    </button>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <button onClick={() => alert('Chức năng đang phát triển')} className="px-3 py-1 bg-white border border-slate-300 text-slate-700 font-semibold rounded-md text-xs hover:bg-slate-100">Xem PDF</button>
                                                        <button onClick={() => alert('Chức năng đang phát triển')} className="px-3 py-1 bg-white border border-slate-300 text-slate-700 font-semibold rounded-md text-xs hover:bg-slate-100">Tải XML</button>
                                                    </div>
                                                )}
                                            </SignatureStepCard>

                                            <SignatureStepCard step={2} title="HIỆU TRƯỞNG KÝ SỐ" status={isPrincipalDone ? 'completed' : isTeacherDone ? 'pending' : 'waiting'} timestamp={formatTimestamp(sig.principalSignedAt)}>
                                                <button onClick={() => handleSign(idx, 'principal')} disabled={!isTeacherDone || isPrincipalDone || role !== 'principal'} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white font-semibold rounded-md text-sm hover:bg-blue-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed">
                                                    <SignatureIcon className="w-4 h-4" />
                                                    <span>Ký số</span>
                                                </button>
                                            </SignatureStepCard>
                                            
                                            <SignatureStepCard step={3} title="VĂN THƯ KÝ SỐ" status={isClerkDone ? 'completed' : isPrincipalDone ? 'pending' : 'waiting'} timestamp={formatTimestamp(sig.clerkSignedAt)}>
                                                <button onClick={() => handleSign(idx, 'clerk')} disabled={!isPrincipalDone || isClerkDone || role !== 'clerk'} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white font-semibold rounded-md text-sm hover:bg-indigo-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed">
                                                    <SignatureIcon className="w-4 h-4" />
                                                    <span>Ký số</span>
                                                </button>
                                            </SignatureStepCard>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
      </Section>
    </div>
  );
};

export default PrincipalReviewSection;