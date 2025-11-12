export type UserRole = 'teacher' | 'principal' | 'clerk';

export interface Student {
  id: number;
  name: string;
  dob: string;
  parents: {
    fatherName: string;
    fatherJob: string;
    motherName: string;
    motherJob: string;
  };
  address: string;
  contact: string;
}

export interface SubjectTeacher {
  id: number;
  subject: string;
  name: string;
  address: string;
  changes: string;
}

export interface ClassOfficer {
    role: string;
    name: string;
}

export interface ParentRepresentative {
    name: string;
    address: string;
    role: string;
    occupation: string;
}

export interface StudentGroupMember {
  id: number;
  name: string;
}

export interface StudentGroup {
  id: number;
  name: string;
  members: StudentGroupMember[];
}

export interface StudentStatsByLocation {
  location: string;
  male: number;
  female: number;
  ethnicity: string;
  total: number;
}

export interface SeatingChartDesk {
  studentId: number | null;
}

export interface SeatingChartData {
  rows: number;
  cols: number;
  desks: SeatingChartDesk[][];
  columnGroups?: (number | null)[];
}

export interface ClassSituationTimePoint {
  time: 'Đầu năm' | 'Giữa HKI' | 'Đầu HKII' | 'Giữa HKII' | 'Cuối năm';
  total: number | string;
  female: number | string;
  unionMembers: number | string;
  heldBack: number | string;
  outOfZone: number | string;
  familyChars: {
    conTB: number | string;
    conLS: number | string;
    conBB: number | string;
    conCheDoTB: number | string;
    conCoCongCM: number | string;
    dacBiet: number | string;
  };
  notes: string;
}

export interface ClassSituation {
  total: number;
  female: number;
  unionMembers: number;
  familyDetails: {
    policyBeneficiaries: number;
    poorHouseholds: number;
    nearPoorHouseholds: number;
    specialCircumstances: number;
  };
}

export interface ClassCharacteristics {
    advantages: string;
    disadvantages: string;
}

export interface YearPlanSection {
    target: string;
    measures: string;
}

export interface YearPlan {
    conduct: YearPlanSection;
    academics: YearPlanSection;
    careerEducation: YearPlanSection;
    lifeSkillsEducation: YearPlanSection;
}

export interface WeeklyReview {
    week: number;
    late: number; // Số học sinh đi muộn
    poorPerformance: number; // Số bị dưới 5,0 hoặc nhận xét loại: yếu, kém
    goodDeeds: number; // Số điểm tốt
    praised: number; // HS được khen
    critiques: number; // HS bị phê bình
    goodSelfManagementPeriods: number; // Số tiết tự quản tốt
    classRating: string; // Xếp loại cả lớp
}

export interface MonthlyPlan {
    month: number;
    year: number;
    plan: string;
    weeklyReviews: WeeklyReview[];
}

export interface QualityRecord {
    timeframe: 'Nửa học kỳ I' | 'Học kỳ I' | 'Nửa học kỳ II' | 'Học kỳ II' | 'Cả năm';
    conduct: { T: number | string, K: number | string, TB: number | string, Y: number | string };
    academics: { G: number | string, K: number | string, TB: number | string, Y: number | string, Kem: number | string };
    notes: string;
}

export interface UnderperformingStudent {
  id: number;
  name: string;
  progress: {
    startOfYear: string;
    midTerm1: string;
    term1: string;
    midTerm2: string;
    term2: string;
  };
}

export interface FeeTracking {
  studentId: number;
  studentName: string;
  fees: { [key: string]: boolean | string };
}

export interface BeneficiaryStudent {
  studentId: number;
  studentName: string;
  category: string;
  riceSubsidy: string;
  decree116: string;
  decree86: string;
  expenseSupport: string;
}

export interface GiftedStudent {
  id: number;
  name: string;
  personalTraits: string;
  familyBackground: string;
  achievements: { term1: string, term2: string };
}

export interface SpecialStudent {
  id: number;
  name: string;
  personalTraits: string;
  familyBackground: string;
  educationalMeasures: string;
}

export interface IndividualMonitoring {
  studentId: number;
  studentName: string;
  notes: string;
}

export interface ParentMeeting {
    studentId: number;
    studentName: string;
    attended: boolean;
    parentFeedback: string;
    teacherFeedback: string;
}

export interface PrincipalSignature {
    month: number;
    year: number;
    comment: string; // Principal's comment
    xmlGeneratedAt: string | null; // ISO Date string
    principalStatus: 'pending' | 'signed';
    principalSignedAt: string | null;
    clerkStatus: 'pending' | 'signed';
    clerkSignedAt: string | null;
}

export interface ParentAttendance {
  studentId: number;
  meeting1: boolean;
  meeting2: boolean;
  meeting3: boolean;
  meeting4: boolean;
}

export interface ParentTeacherCoordination {
  attendance: ParentAttendance[];
  meetingNotes: {
    meeting1: string;
    meeting2: string;
    meeting3: string;
    meeting4: string;
  };
}

export interface ExpenseItem {
  id: number;
  description: string;
  estimatedCost: number | string;
  actualCost: number | string;
  notes: string;
}

export interface ClassBudget {
  semester1: ExpenseItem[];
  semester2: ExpenseItem[];
}

export interface EndOfYearActivities {
  semester2Review: string;
  yearEndSummary: string;
  summerActivityPrep: string;
}

export interface Handbook {
  id: string;
  schoolYear: string;
  schoolName: string;
  departmentName: string;
  className: string;
  teacherName: string;
  
  // Part 1: Thông tin chung
  students: Student[];
  subjectTeachers: SubjectTeacher[];
  
  // Part 2: Tổ chức lớp
  studentGroups: StudentGroup[];
  classLayout: SeatingChartData;
  classOfficers: ClassOfficer[];
  studentStatsByLocation: StudentStatsByLocation[];
  parentRepresentatives: ParentRepresentative[];
  
  // Part 3: Kế hoạch giáo dục
  classSituation: ClassSituation;
  classSituationByTime: ClassSituationTimePoint[];
  classCharacteristics: ClassCharacteristics;
  yearPlan: YearPlan;
  monthlyPlans: MonthlyPlan[];
  
  // Part 4: Theo dõi học sinh
  classQuality: QualityRecord[];
  underperformingStudents: UnderperformingStudent[];
  feeList: string[];
  feeTracking: FeeTracking[];
  beneficiaryStudents: BeneficiaryStudent[];
  giftedStudents: GiftedStudent[];
  specialStudents: SpecialStudent[];
  individualMonitoring: IndividualMonitoring[];
  
  // Part 5: Phối hợp & Tài chính
  classBudget: ClassBudget;
  parentMeetings: ParentMeeting[];
  parentTeacherCoordination: ParentTeacherCoordination;

  // Part 6: Ghi chép và ký duyệt
  endOfYearActivities: EndOfYearActivities;
  teacherNotes: string;
  principalSignatures: PrincipalSignature[];
}