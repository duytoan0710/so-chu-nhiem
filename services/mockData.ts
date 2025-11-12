
import { Student, SubjectTeacher } from '../types';

const mockStudents: Student[] = [
  { id: 1, name: 'Nguyễn Thị An', dob: '15/08/2009', parents: { fatherName: 'Nguyễn Văn Ba', fatherJob: 'Kỹ sư', motherName: 'Trần Thị Bốn', motherJob: 'Giáo viên' }, address: 'Số 1, Đường ABC, Quận 1', contact: '0901234567' },
  { id: 2, name: 'Lê Văn Bình', dob: '20/03/2009', parents: { fatherName: 'Lê Văn Năm', fatherJob: 'Bác sĩ', motherName: 'Phạm Thị Sáu', motherJob: 'Y tá' }, address: 'Số 2, Đường DEF, Quận 2', contact: '0902345678' },
  { id: 3, name: 'Trần Thị Cúc', dob: '05/11/2009', parents: { fatherName: 'Trần Văn Bảy', fatherJob: 'Kinh doanh', motherName: 'Hoàng Thị Tám', motherJob: 'Nội trợ' }, address: 'Số 3, Đường GHI, Quận 3', contact: '0903456789' },
  { id: 4, name: 'Phạm Văn Dũng', dob: '12/01/2009', parents: { fatherName: 'Phạm Văn Chín', fatherJob: 'Công nhân', motherName: 'Vũ Thị Mười', motherJob: 'Công nhân' }, address: 'Số 4, Đường JKL, Quận 4', contact: '0904567890' },
];

const mockSubjectTeachers: SubjectTeacher[] = [
  { id: 1, subject: 'Toán', name: 'Trần Thị Mai', address: 'Quận 1, TPHCM', changes: '' },
  { id: 2, subject: 'Vật lý', name: 'Lê Văn Hùng', address: 'Quận 2, TPHCM', changes: '' },
  { id: 3, subject: 'Hóa học', name: 'Nguyễn Thị Lan', address: 'Quận 3, TPHCM', changes: '' },
  { id: 4, subject: 'Ngữ văn', name: 'Phạm Văn Tuấn', address: 'Quận 4, TPHCM', changes: '' },
  { id: 5, subject: 'Tiếng Anh', name: 'Hoàng Thị Kim', address: 'Quận 5, TPHCM', changes: '' },
  { id: 6, subject: 'Lịch sử', name: 'Vũ Văn Nam', address: 'Quận 6, TPHCM', changes: '' },
  { id: 7, subject: 'Địa lí', name: 'Đặng Thị Hoa', address: 'Quận 7, TPHCM', changes: '' },
];

export const getStudentsForClass = (className: string): Promise<Student[]> => {
  console.log(`Fetching students for class ${className}`);
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(mockStudents);
    }, 500);
  });
};

export const getSubjectTeachers = (): Promise<SubjectTeacher[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(mockSubjectTeachers);
    }, 500);
  });
};
