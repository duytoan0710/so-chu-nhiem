import React, { useState } from 'react';
import { Handbook, ExpenseItem, UserRole } from '../../types';
import { ChevronDownIcon, EditIcon, SaveIcon, TrashIcon, PlusCircleIcon } from '../icons';

interface Props {
  handbook: Handbook;
  onUpdate: (updatedHandbook: Handbook) => void;
  role: UserRole;
}

const Section: React.FC<{
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  isEditable?: boolean;
  isEditing?: boolean;
  onToggleEdit?: () => void;
}> = ({ title, children, defaultOpen = true, isEditable = true, isEditing, onToggleEdit }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
      <div className="w-full relative flex justify-between items-center text-left bg-gradient-to-r from-sky-600 to-sky-700 text-white px-6 sm:px-8 py-3">
        <h2 className="text-lg font-bold uppercase tracking-wide flex-1">{title}</h2>
        <div className="flex items-center gap-4 ml-4">
          {isEditable && onToggleEdit && (
            <button 
              onClick={onToggleEdit}
              className={`flex items-center justify-center gap-2 w-32 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                isEditing 
                ? 'bg-green-500 hover:bg-green-600 text-white' 
                : 'bg-white text-sky-700 hover:bg-slate-100 shadow-sm'
              }`}
            >
              {isEditing ? <SaveIcon className="w-5 h-5" /> : <EditIcon className="w-5 h-5" />}
              <span>{isEditing ? 'Lưu' : 'Chỉnh sửa'}</span>
            </button>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2"
            aria-expanded={isOpen}
          >
            <span className="text-xs font-medium uppercase hidden sm:inline">{isOpen ? 'Thu gọn' : 'Mở rộng'}</span>
            <ChevronDownIcon className={`w-6 h-6 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[9999px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="p-6 sm:p-8">
            {children}
        </div>
      </div>
    </div>
  );
};

const EditableCell: React.FC<{isEditing: boolean, value: string | number, onChange: (val: any) => void, type?: 'text' | 'number', className?: string}> = ({ isEditing, value, onChange, type='text', className='' }) => {
    if (isEditing) {
      return (
        <input 
          type={type}
          value={value || ''}
          onChange={e => onChange(type === 'number' ? e.target.valueAsNumber || 0 : e.target.value)}
          className={`w-full bg-slate-50 p-2 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-sky-500 text-sm ${className}`}
        />
      );
    }
    const displayValue = type === 'number' ? (value ? new Intl.NumberFormat('vi-VN').format(Number(value)) : '0') : value;
    return <span className={`block p-2 text-sm ${!value ? 'italic text-slate-400' : 'text-slate-700'}`}>{displayValue}</span>;
}


const BudgetTable: React.FC<{
    title: string;
    expenses: ExpenseItem[];
    isEditing: boolean;
    onExpenseChange: (index: number, field: keyof ExpenseItem, value: string | number) => void;
    onAddExpense: () => void;
    onRemoveExpense: (index: number) => void;
}> = ({ title, expenses, isEditing, onExpenseChange, onAddExpense, onRemoveExpense }) => {
    
    const calculateTotal = (field: 'estimatedCost' | 'actualCost') => {
        return expenses.reduce((acc, item) => acc + (Number(item[field]) || 0), 0);
    };

    const formatCurrency = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

    return (
        <div className="mb-8">
            <h3 className="text-lg font-bold text-slate-800 mb-4 text-center">{title}</h3>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border-collapse border border-slate-300 text-sm">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="p-2 border border-slate-300 w-12">STT</th>
                            <th className="p-2 border border-slate-300 text-left">Nội dung chi</th>
                            <th className="p-2 border border-slate-300 w-40">Dự trù (VND)</th>
                            <th className="p-2 border border-slate-300 w-40">Thực chi (VND)</th>
                            <th className="p-2 border border-slate-300 text-left">Ghi chú</th>
                            {isEditing && <th className="p-2 border border-slate-300 w-16"></th>}
                        </tr>
                    </thead>
                    <tbody>
                        {expenses.map((item, index) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                                <td className="p-2 border border-slate-300 text-center">{index + 1}</td>
                                <td className="p-1 border border-slate-300">
                                    <EditableCell isEditing={isEditing} value={item.description} onChange={val => onExpenseChange(index, 'description', val)} />
                                </td>
                                <td className="p-1 border border-slate-300 text-right">
                                     <EditableCell isEditing={isEditing} value={item.estimatedCost} onChange={val => onExpenseChange(index, 'estimatedCost', val)} type="number" className="text-right" />
                                </td>
                                <td className="p-1 border border-slate-300 text-right">
                                    <EditableCell isEditing={isEditing} value={item.actualCost} onChange={val => onExpenseChange(index, 'actualCost', val)} type="number" className="text-right" />
                                </td>
                                <td className="p-1 border border-slate-300">
                                    <EditableCell isEditing={isEditing} value={item.notes} onChange={val => onExpenseChange(index, 'notes', val)} />
                                </td>
                                {isEditing && (
                                    <td className="p-1 border border-slate-300 text-center">
                                        <button onClick={() => onRemoveExpense(index)} className="text-slate-400 hover:text-red-600 p-1">
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                         {isEditing && (
                            <tr>
                                <td colSpan={6} className="p-2 border border-slate-300">
                                    <button onClick={onAddExpense} className="flex items-center gap-2 text-sm text-sky-600 font-semibold hover:underline">
                                        <PlusCircleIcon className="w-5 h-5" />
                                        Thêm khoản chi
                                    </button>
                                </td>
                            </tr>
                        )}
                    </tbody>
                    <tfoot>
                        <tr className="bg-slate-100 font-bold text-slate-800">
                            <td colSpan={2} className="p-2 border border-slate-300 text-right">Tổng cộng</td>
                            <td className="p-2 border border-slate-300 text-right">{formatCurrency(calculateTotal('estimatedCost'))}</td>
                            <td className="p-2 border border-slate-300 text-right">{formatCurrency(calculateTotal('actualCost'))}</td>
                            <td colSpan={isEditing ? 2 : 1} className="p-2 border border-slate-300"></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};

const ClassBudgetSection: React.FC<Props> = ({ handbook, onUpdate, role }) => {
  const [isEditing, setIsEditing] = useState(false);

  const handleExpenseChange = (semester: 'semester1' | 'semester2', index: number, field: keyof ExpenseItem, value: string | number) => {
    const updatedBudget = { ...handbook.classBudget };
    const updatedSemester = [...updatedBudget[semester]];
    updatedSemester[index] = { ...updatedSemester[index], [field]: value };
    onUpdate({ ...handbook, classBudget: { ...updatedBudget, [semester]: updatedSemester } });
  };

  const addExpenseItem = (semester: 'semester1' | 'semester2') => {
    const newId = Math.max(0, ...handbook.classBudget.semester1.map(i => i.id), ...handbook.classBudget.semester2.map(i => i.id)) + 1;
    const newItem: ExpenseItem = { id: newId, description: '', estimatedCost: '', actualCost: '', notes: '' };
    const updatedBudget = { ...handbook.classBudget };
    updatedBudget[semester] = [...updatedBudget[semester], newItem];
    onUpdate({ ...handbook, classBudget: updatedBudget });
  };

  const removeExpenseItem = (semester: 'semester1' | 'semester2', index: number) => {
    const updatedBudget = { ...handbook.classBudget };
    updatedBudget[semester] = updatedBudget[semester].filter((_, i) => i !== index);
    onUpdate({ ...handbook, classBudget: updatedBudget });
  };

  return (
    <div className="printable-section">
      <Section title="Dự toán kinh phí hoạt động" isEditable={role === 'teacher'} isEditing={isEditing} onToggleEdit={() => setIsEditing(!isEditing)}>
        <BudgetTable
          title="HỌC KỲ I"
          expenses={handbook.classBudget.semester1}
          isEditing={isEditing}
          onExpenseChange={(index, field, value) => handleExpenseChange('semester1', index, field, value)}
          onAddExpense={() => addExpenseItem('semester1')}
          onRemoveExpense={(index) => removeExpenseItem('semester1', index)}
        />
        <BudgetTable
          title="HỌC KỲ II"
          expenses={handbook.classBudget.semester2}
          isEditing={isEditing}
          onExpenseChange={(index, field, value) => handleExpenseChange('semester2', index, field, value)}
          onAddExpense={() => addExpenseItem('semester2')}
          onRemoveExpense={(index) => removeExpenseItem('semester2', index)}
        />
      </Section>
    </div>
  );
};

export default ClassBudgetSection;