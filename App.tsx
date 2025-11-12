import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Handbook, SeatingChartData, ClassSituationTimePoint, ClassBudget, MonthlyPlan, PrincipalSignature, Student, StudentGroup, ClassOfficer, ParentRepresentative, StudentStatsByLocation, QualityRecord, UnderperformingStudent, FeeTracking, BeneficiaryStudent, GiftedStudent, SpecialStudent, IndividualMonitoring, ParentAttendance, ExpenseItem, UserRole } from './types';
import HandbookView from './components/HandbookView';
import { getStudentsForClass, getSubjectTeachers } from './services/mockData';
import Dashboard from './components/Dashboard';

// --- MOCK DATA HELPERS ---
const firstNames = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hải', 'Khánh', 'Linh', 'Minh', 'Nam', 'Oanh', 'Phúc', 'Quân', 'Sơn', 'Thảo', 'Uyên', 'Việt', 'Xuân', 'Yến'];
const lastNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Phan', 'Đặng', 'Bùi', 'Đỗ'];
const middleNames = ['Văn', 'Thị', 'Hữu', 'Minh', 'Gia', 'Nhật', 'Bảo', 'Ngọc', 'Quỳnh'];
const jobs = ['Kỹ sư', 'Bác sĩ', 'Giáo viên', 'Kinh doanh', 'Công nhân', 'Nội trợ', 'Tài xế', 'Nhân viên văn phòng'];
const locations = ['Xã An Bình', 'Thị trấn Cát Tường', 'Phường Hòa Lạc', 'Xã Tân Tiến', 'Phường Quang Trung'];

const randomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const shuffle = <T,>(arr: T[]): T[] => arr.sort(() => Math.random() - 0.5);
// --- END MOCK DATA HELPERS ---

const createStudents = (count: number): Student[] => {
    const students: Student[] = [];
    const usedNames = new Set<string>();
    for (let i = 1; i <= count; i++) {
        let name;
        do {
            name = `${randomItem(lastNames)} ${randomItem(middleNames)} ${randomItem(firstNames)}`;
        } while (usedNames.has(name));
        usedNames.add(name);
        
        const fatherName = `${randomItem(lastNames)} Văn ${randomItem(firstNames)}`;
        const motherName = `${randomItem(lastNames)} Thị ${randomItem(firstNames)}`;

        students.push({
            id: i,
            name,
            dob: `${randomInt(1, 28)}/${randomInt(1, 12)}/2009`,
            parents: {
                fatherName,
                fatherJob: randomItem(jobs),
                motherName,
                motherJob: randomItem(jobs),
            },
            address: `Số ${i}, ${randomItem(locations)}`,
            contact: `09${randomInt(10, 99)}${randomInt(100, 999)}${randomInt(100, 999)}`
        });
    }
    return students;
};

const createEmptySeatingChart = (rows: number, cols: number, students: Student[]): SeatingChartData => {
  const desks = Array(rows).fill(null).map(() => Array(cols).fill(null).map(() => ({ studentId: null })));
  const shuffledStudents = shuffle(students);
  let studentIndex = 0;
  // Place ~80% of students
  for(let r = 0; r < rows; r++) {
    for(let c = 0; c < cols; c++) {
      if(studentIndex < shuffledStudents.length * 0.8 && Math.random() > 0.2) {
        desks[r][c].studentId = shuffledStudents[studentIndex].id;
        studentIndex++;
      }
    }
  }

  return { rows, cols, desks, columnGroups: [1, 2, 3, 4] };
};

const createInitialTimePoints = (students: Student[]): ClassSituationTimePoint[] => {
    const startCount = students.length;
    const startFemale = students.filter(s => s.name.includes('Thị')).length;
    const initial: ClassSituationTimePoint[] = [
        { time: 'Đầu năm', total: startCount, female: startFemale, unionMembers: startCount, heldBack: randomInt(0,1), outOfZone: randomInt(1,3), familyChars: { conTB: randomInt(0,1), conLS: randomInt(0,1), conBB: 0, conCheDoTB: 0, conCoCongCM: 0, dacBiet: 1 }, notes: '' },
        { time: 'Giữa HKI', total: startCount, female: startFemale, unionMembers: startCount, heldBack: '', outOfZone: '', familyChars: { conTB: '', conLS: '', conBB: '', conCheDoTB: '', conCoCongCM: '', dacBiet: '' }, notes: '1 HS chuyển đi' },
        { time: 'Đầu HKII', total: startCount - 1, female: startFemale, unionMembers: startCount - 1, heldBack: '', outOfZone: '', familyChars: { conTB: '', conLS: '', conBB: '', conCheDoTB: '', conCoCongCM: '', dacBiet: '' }, notes: 'Tiếp nhận 1 HS chuyển đến' },
        { time: 'Giữa HKII', total: startCount, female: startFemale + 1, unionMembers: startCount, heldBack: '', outOfZone: '', familyChars: { conTB: '', conLS: '', conBB: '', conCheDoTB: '', conCoCongCM: '', dacBiet: '' }, notes: '' },
        { time: 'Cuối năm', total: startCount, female: startFemale + 1, unionMembers: startCount, heldBack: '', outOfZone: '', familyChars: { conTB: '', conLS: '', conBB: '', conCheDoTB: '', conCoCongCM: '', dacBiet: '' }, notes: '' },
    ];
    return initial;
};

const createClassBudget = (): ClassBudget => {
  const createItems = (): ExpenseItem[] => [
    { id: 1, description: 'Photo tài liệu học tập', estimatedCost: 200000, actualCost: 185000, notes: '' },
    { id: 2, description: 'Phấn viết, bút lông', estimatedCost: 50000, actualCost: 50000, notes: '' },
    { id: 3, description: 'Trang trí lớp học', estimatedCost: 150000, actualCost: 175000, notes: 'Phát sinh thêm giấy màu' },
    { id: 4, description: 'Quỹ hoạt động phong trào', estimatedCost: 300000, actualCost: 250000, notes: 'Tiết kiệm được' }
  ];
  return { semester1: createItems(), semester2: createItems() };
};

const createMonthlyPlans = (startYear: number): MonthlyPlan[] => {
    const plans = [
        "Ổn định nề nếp đầu năm.\nBầu ban cán sự lớp.\nPhổ biến nội quy, quy chế.",
        "Thi đua học tập chào mừng 20/10.\nPhát động phong trào học tốt, tuần học tốt.\nKiểm tra giữa kỳ.",
        "Tổ chức hoạt động chào mừng ngày nhà giáo Việt Nam 20/11.\nSơ kết thi đua đợt 1.",
        "Tập trung ôn tập chuẩn bị thi cuối học kỳ I.\nHoàn thành các bài kiểm tra định kỳ.\nSinh hoạt chủ đề 'Uống nước nhớ nguồn' 22/12.",
        "Sơ kết học kỳ I, đề ra phương hướng học kỳ II.\nNghỉ tết Nguyên Đán.\nTriển khai kế hoạch HKII.",
        "Phát động thi đua đợt 2.\nTổ chức hoạt động 8/3, 26/3.\nBồi dưỡng học sinh giỏi.",
        "Tăng tốc ôn tập, chuẩn bị kiểm tra giữa HKII.\nKiểm tra nề nếp, chuyên cần.",
        "Ôn tập chuẩn bị thi cuối học kỳ II.\nHoàn thành chương trình năm học.",
        "Tổ chức tổng kết năm học.\nBàn giao học sinh về sinh hoạt hè tại địa phương.\nHoàn thành sổ sách."
    ];
    return Array(9).fill(null).map((_, i) => {
        const month = (i + 8) % 12 + 1;
        return { 
            month: month, 
            year: month >= 9 ? startYear : startYear + 1, 
            plan: plans[i], 
            weeklyReviews: Array.from({ length: 4 }, (_, j) => ({ 
                week: j + 1, 
                late: randomInt(0, 3), 
                poorPerformance: randomInt(1, 5), 
                goodDeeds: randomInt(5, 15), 
                praised: randomInt(3, 8), 
                critiques: randomInt(1, 4), 
                goodSelfManagementPeriods: randomInt(2, 5), 
                classRating: randomItem(['Tốt', 'Khá']) 
            }))
        };
    });
};

const createPrincipalSignatures = (startYear: number): PrincipalSignature[] => {
    return Array(9).fill(null).map((_, i) => {
      const month = (i + 8) % 12 + 1;
      return { 
        month: month, 
        year: month >= 9 ? startYear : startYear + 1, 
        comment: '',
        xmlGeneratedAt: null,
        principalStatus: 'pending',
        principalSignedAt: null,
        clerkStatus: 'pending',
        clerkSignedAt: null,
      }
    });
};

const createHandbook = (schoolYear: string, className: string, teacherName: string): Handbook => {
    const startYear = parseInt(schoolYear.split(' - ')[0]);
    const studentCount = randomInt(40, 45);
    const students = createStudents(studentCount);
    const femaleCount = students.filter(s => s.name.includes('Thị')).length;

    const studentGroups: StudentGroup[] = [
        { id: 1, name: 'Tổ 1', members: students.slice(0, 11).map(s => ({ id: s.id, name: s.name })) },
        { id: 2, name: 'Tổ 2', members: students.slice(11, 22).map(s => ({ id: s.id, name: s.name })) },
        { id: 3, name: 'Tổ 3', members: students.slice(22, 33).map(s => ({ id: s.id, name: s.name })) },
        { id: 4, name: 'Tổ 4', members: students.slice(33).map(s => ({ id: s.id, name: s.name })) },
    ];
    
    const classOfficers: ClassOfficer[] = [
      { role: 'Lớp trưởng', name: students[0].name },
      { role: 'Bí thư', name: students[1].name },
      { role: 'P. Học tập', name: students[2].name },
      { role: 'P. Lao động', name: students[3].name },
      { role: 'Thủ quỹ', name: students[4].name },
    ];

    const parentRepresentatives: ParentRepresentative[] = [
      { name: `Ông ${students[0].parents.fatherName}`, role: 'Hội trưởng', address: students[0].address, occupation: students[0].parents.fatherJob },
      { name: `Bà ${students[1].parents.motherName}`, role: 'Hội phó', address: students[1].address, occupation: students[1].parents.motherJob },
    ];
    
    const studentStatsByLocation: StudentStatsByLocation[] = locations.slice(0,3).map(loc => {
      const male = randomInt(5,10);
      const female = randomInt(5,10);
      return { location: loc, male, female, ethnicity: 'Kinh', total: male + female };
    });

    const qualityRecords: QualityRecord[] = [
      { timeframe: 'Học kỳ I', conduct: { T: 30, K: 10, TB: 0, Y: 0 }, academics: { G: 15, K: 20, TB: 5, Y: 0, Kem: 0 }, notes: 'Lớp có nhiều tiến bộ.' },
      { timeframe: 'Học kỳ II', conduct: { T: 35, K: 5, TB: 0, Y: 0 }, academics: { G: 20, K: 18, TB: 2, Y: 0, Kem: 0 }, notes: 'Kết quả học tập được nâng cao.' },
      { timeframe: 'Cả năm', conduct: { T: 32, K: 8, TB: 0, Y: 0 }, academics: { G: 18, K: 20, TB: 2, Y: 0, Kem: 0 }, notes: '' },
    ];

    const underperformingStudents: UnderperformingStudent[] = students.slice(5, 8).map(s => ({
      id: s.id, name: s.name, progress: { startOfYear: 'Yếu', midTerm1: 'TB', term1: 'TB', midTerm2: 'Khá', term2: 'Khá' }
    }));
    
    const feeList = ['Quỹ lớp', 'BHYT', 'Nước uống', 'Học phí HK1'];
    const feeTracking: FeeTracking[] = students.map(s => ({
      studentId: s.id, studentName: s.name, fees: {
        'Quỹ lớp': Math.random() > 0.1,
        'BHYT': Math.random() > 0.05,
        'Nước uống': Math.random() > 0.1,
        'Học phí HK1': Math.random() > 0.2,
      }
    }));
    
    const beneficiaryStudents: BeneficiaryStudent[] = students.slice(8,10).map(s => ({
      studentId: s.id, studentName: s.name, category: randomItem(['Hộ nghèo', 'Cận nghèo']), riceSubsidy: 'Có', decree116: 'Không', decree86: 'Có', expenseSupport: 'Có'
    }));

    const giftedStudents: GiftedStudent[] = students.slice(10, 13).map(s => ({
      id: s.id, name: s.name, personalTraits: 'Nhanh nhẹn, thông minh, có khả năng tư duy tốt.', familyBackground: 'Gia đình quan tâm, tạo điều kiện học tập.', achievements: { term1: 'HSG', term2: 'HSG cấp trường môn Toán' }
    }));
    
    const specialStudents: SpecialStudent[] = students.slice(13, 15).map(s => ({
      id: s.id, name: s.name, personalTraits: 'Hay nói chuyện riêng, chưa tập trung.', familyBackground: 'Bố mẹ đi làm xa.', educationalMeasures: 'Thường xuyên nhắc nhở, trao đổi với gia đình.'
    }));
    
    const individualMonitoring: IndividualMonitoring[] = students.slice(15, 18).map(s => ({
      studentId: s.id, studentName: s.name, notes: `Tuần 5: Em ${s.name.split(' ').pop()} có tiến bộ trong việc chuẩn bị bài cũ.\nTuần 8: Cần nhắc nhở thêm về việc làm bài tập về nhà.`
    }));

    const parentAttendance: ParentAttendance[] = students.map(s => ({
      studentId: s.id,
      meeting1: Math.random() > 0.1,
      meeting2: Math.random() > 0.15,
      meeting3: Math.random() > 0.2,
      meeting4: Math.random() > 0.25,
    }));
    
    const parentMeetingNotes = {
      meeting1: "Họp đầu năm, phổ biến kế hoạch, bầu ban đại diện CMHS.",
      meeting2: "Thông báo kết quả giữa HKI, trao đổi về nề nếp, học tập.",
      meeting3: "Sơ kết HKI, bàn phương hướng HKII.",
      meeting4: "Tổng kết năm học, bàn giao hè.",
    };

    return {
        id: `hb_${startYear}_${className.toLowerCase().replace(/\s+/g, '')}`,
        schoolYear,
        className,
        teacherName,
        schoolName: 'TRƯỜNG THPT ABC',
        departmentName: 'SỞ GIÁO DỤC VÀ ĐÀO TẠO XYZ',
        students,
        subjectTeachers: [],
        studentGroups,
        classLayout: createEmptySeatingChart(5, 4, students),
        classOfficers,
        studentStatsByLocation,
        parentRepresentatives,
        classSituation: { total: studentCount, female: femaleCount, unionMembers: studentCount, familyDetails: { policyBeneficiaries: 2, poorHouseholds: 1, nearPoorHouseholds: 1, specialCircumstances: 2 } },
        classSituationByTime: createInitialTimePoints(students),
        classCharacteristics: { advantages: 'Đa số học sinh ngoan, có ý thức học tập tốt.\nBan cán sự lớp năng nổ, nhiệt tình.', disadvantages: 'Một vài em còn mải chơi, chưa tập trung trong giờ học.\nKỹ năng làm việc nhóm còn hạn chế.' },
        yearPlan: { 
          conduct: { target: '100% hạnh kiểm Tốt và Khá, trong đó trên 80% hạnh kiểm Tốt.', measures: 'Theo dõi sát sao nề nếp, kết hợp chặt chẽ với phụ huynh.' }, 
          academics: { target: 'Trên 50% học lực Giỏi và Khá. Không có học sinh Yếu, Kém.', measures: 'Đổi mới phương pháp dạy học, tổ chức học nhóm, đôi bạn cùng tiến.' }, 
          careerEducation: { target: '100% học sinh được tư vấn, định hướng nghề nghiệp.', measures: 'Tổ chức các buổi sinh hoạt hướng nghiệp, mời chuyên gia.' }, 
          lifeSkillsEducation: { target: 'Trang bị các kỹ năng sống cơ bản cho học sinh.', measures: 'Tổ chức các hoạt động ngoại khóa, chuyên đề kỹ năng sống.' } 
        },
        monthlyPlans: createMonthlyPlans(startYear),
        classQuality: qualityRecords,
        underperformingStudents,
        feeList,
        feeTracking,
        beneficiaryStudents,
        giftedStudents,
        specialStudents,
        individualMonitoring,
        classBudget: createClassBudget(),
        parentMeetings: [],
        parentTeacherCoordination: { meetingNotes: parentMeetingNotes, attendance: parentAttendance },
        endOfYearActivities: { 
          semester2Review: 'Đánh giá cao sự nỗ lực của cả lớp trong HKII, nhiều em có sự tiến bộ vượt bậc.', 
          yearEndSummary: 'Lớp đạt danh hiệu Lớp tiên tiến. 18 em đạt HSG, 20 em đạt HSTT.', 
          summerActivityPrep: 'Phân công học sinh tham gia sinh hoạt hè tại địa phương. Nhắc nhở an toàn trong dịp hè.' 
        },
        teacherNotes: '',
        principalSignatures: createPrincipalSignatures(startYear),
    };
};

const teachers = ['Nguyễn Thị Lan', 'Lê Văn Hùng', 'Trần Thị Mai', 'Phạm Văn Tuấn', 'Hoàng Thị Kim', 'Vũ Văn Nam'];

const createInitialHandbooks = (): Handbook[] => {
    const handbooks: Handbook[] = [
        // 2024 - 2025
        createHandbook('2024 - 2025', '10A1', 'Nguyễn Thị Lan'),
        createHandbook('2024 - 2025', '10A2', 'Lê Văn Hùng'),
        createHandbook('2024 - 2025', '10A3', 'Trần Thị Mai'),
        createHandbook('2024 - 2025', '11B1', 'Phạm Văn Tuấn'),
        createHandbook('2024 - 2025', '11B2', 'Hoàng Thị Kim'),
        createHandbook('2024 - 2025', '12C1', 'Vũ Văn Nam'),
        createHandbook('2024 - 2025', '12C2', 'Nguyễn Thị Lan'),
        
        // 2023 - 2024
        createHandbook('2023 - 2024', '12A3', 'Nguyễn Thị Lan'),
        createHandbook('2023 - 2024', '10D1', 'Lê Văn Hùng'),
        createHandbook('2023 - 2024', '11A5', 'Trần Thị Mai'),
        
        // 2022 - 2023
        createHandbook('2022 - 2023', '11B5', 'Nguyễn Thị Lan'),
        createHandbook('2022 - 2023', '10C2', 'Phạm Văn Tuấn'),
    ];

    // Add some signature history to the first handbook for demo purposes
    const firstHb = handbooks[0];
    if (firstHb) {
        firstHb.principalSignatures[0] = { ...firstHb.principalSignatures[0], comment: 'Thực hiện tốt kế hoạch.', xmlGeneratedAt: new Date().toISOString(), principalStatus: 'signed', principalSignedAt: new Date().toISOString(), clerkStatus: 'signed', clerkSignedAt: new Date().toISOString() };
        firstHb.principalSignatures[1] = { ...firstHb.principalSignatures[1], comment: 'Cần quan tâm hơn đến học sinh yếu.', xmlGeneratedAt: new Date().toISOString(), principalStatus: 'signed', principalSignedAt: new Date().toISOString(), clerkStatus: 'pending' };
        firstHb.principalSignatures[2] = { ...firstHb.principalSignatures[2], comment: 'Tốt.', xmlGeneratedAt: new Date().toISOString(), principalStatus: 'pending' };
    }
    
    return handbooks;
};


const App: React.FC = () => {
  const [handbooks, setHandbooks] = useState<Handbook[]>(createInitialHandbooks);
  const [selectedHandbookId, setSelectedHandbookId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('teacher');

  const [newHandbookInfo, setNewHandbookInfo] = useState({
    className: '',
    teacherName: 'Nguyễn Thị Lan',
    schoolYear: '2025 - 2026',
  });

  const availableClassesForNewYear = useMemo(() => {
    // In a real app, this would come from a data source defining teacher assignments.
    // For this demo, we assume the teacher is assigned to these classes for the new year.
    const assignedClasses = ['10A10', '11B5', '12C8'];
    
    // Find which of these classes already have a handbook for the target year.
    const existingClassesForYear = handbooks
        .filter(h => h.schoolYear === '2025 - 2026' && h.teacherName === 'Nguyễn Thị Lan')
        .map(h => h.className);
        
    // Return only the classes that don't have a handbook yet.
    return assignedClasses.filter(c => !existingClassesForYear.includes(c));
  }, [handbooks]);

  // Set the default class name when the modal is opened.
  useEffect(() => {
    if (isCreating) {
        setNewHandbookInfo(prev => ({
            ...prev,
            className: availableClassesForNewYear.length > 0 ? availableClassesForNewYear[0] : ''
        }));
    }
  }, [isCreating, availableClassesForNewYear]);

  const selectedHandbook = useMemo(() => {
    return handbooks.find(h => h.id === selectedHandbookId) || null;
  }, [handbooks, selectedHandbookId]);

  const handbooksForCurrentUser = useMemo(() => {
    if (currentUserRole === 'teacher') {
      return handbooks.filter(h => h.teacherName === 'Nguyễn Thị Lan');
    }
    return handbooks;
  }, [handbooks, currentUserRole]);

  const handleCreateHandbook = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHandbookInfo.className) {
        alert("Vui lòng chọn một lớp.");
        return;
    }
    setIsLoading(true);
    try {
      const teachers = await getSubjectTeachers();
      
      const newHandbook: Handbook = {
        ...createHandbook(newHandbookInfo.schoolYear, newHandbookInfo.className, newHandbookInfo.teacherName),
        id: `hb_${Date.now()}`,
        subjectTeachers: teachers,
      };
      
      setHandbooks(prev => [...prev, newHandbook]);
      setSelectedHandbookId(newHandbook.id);
      setIsCreating(false);
      setNewHandbookInfo({ className: '', teacherName: 'Nguyễn Thị Lan', schoolYear: '2025 - 2026' });

    } catch (error) {
      console.error("Failed to create handbook:", error);
    } finally {
      setIsLoading(false);
    }
  }, [newHandbookInfo]);
  
  const handleUpdateHandbook = useCallback((updatedHandbook: Handbook) => {
    setHandbooks(prevHandbooks => 
        prevHandbooks.map(h => h.id === updatedHandbook.id ? updatedHandbook : h)
    );
  }, []);
  
  const handleBackToList = () => {
    setSelectedHandbookId(null);
  };

  if (selectedHandbook) {
    return (
      <HandbookView 
        handbook={selectedHandbook} 
        onUpdate={handleUpdateHandbook}
        onBack={handleBackToList}
        role={currentUserRole}
      />
    );
  }

  return (
    <>
      <Dashboard
        handbooks={handbooksForCurrentUser}
        role={currentUserRole}
        setCurrentUserRole={setCurrentUserRole}
        onSelectHandbook={setSelectedHandbookId}
        onStartCreating={() => setIsCreating(true)}
      />
      {isCreating && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 transition-opacity" onClick={() => setIsCreating(false)}>
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md transform transition-all" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold mb-6 text-slate-800">Khởi tạo Sổ Chủ Nhiệm mới</h2>
                <form onSubmit={handleCreateHandbook}>
                    <div className="space-y-4">
                         <div>
                            <label htmlFor="className" className="block text-sm font-medium text-slate-600 mb-1">Tên lớp</label>
                            <div className="relative">
                                <select 
                                  id="className" 
                                  value={newHandbookInfo.className} 
                                  onChange={e => setNewHandbookInfo({...newHandbookInfo, className: e.target.value})} 
                                  required 
                                  disabled={availableClassesForNewYear.length === 0}
                                  className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white appearance-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                                >
                                  {availableClassesForNewYear.length > 0 ? (
                                    availableClassesForNewYear.map(cls => <option key={cls} value={cls}>{cls}</option>)
                                  ) : (
                                    <option value="" disabled>Không có lớp để tạo sổ</option>
                                  )}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-700">
                                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="teacherName" className="block text-sm font-medium text-slate-600 mb-1">Tên Giáo viên Chủ nhiệm</label>
                            <input type="text" id="teacherName" value={newHandbookInfo.teacherName} readOnly required className="w-full px-3 py-2 border border-slate-300 rounded-md bg-slate-100 text-slate-500 cursor-not-allowed" />
                        </div>
                         <div>
                            <label htmlFor="schoolYear" className="block text-sm font-medium text-slate-600 mb-1">Năm học</label>
                            <input type="text" id="schoolYear" value={newHandbookInfo.schoolYear} readOnly required className="w-full px-3 py-2 border border-slate-300 rounded-md bg-slate-100 text-slate-500 cursor-not-allowed" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-8">
                        <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400">Hủy</button>
                        <button type="submit" disabled={isLoading || availableClassesForNewYear.length === 0} className="px-4 py-2 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-slate-400 flex items-center gap-2">
                             {isLoading ? (
                              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            ) : null}
                            {isLoading ? 'Đang tạo...' : 'Tạo sổ'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </>
  );
};

export default App;