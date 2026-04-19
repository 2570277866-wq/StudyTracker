// 学习阶段
export interface Goal {
  id: string;
  text: string;
  completed: boolean;
  deadline?: string;
}

export interface Stage {
  id: string;
  name: string;
  desc: string;
  order: number;
  goals: Goal[];
}

// 打卡记录
export interface Record {
  id: string;
  date: string;
  tags: string[];
  time: string;
}

// 应用数据
export interface AppData {
  stages: Stage[];
  records: Record[];
  settings: {
    dailyGoal: number;
  };
  currentStageIndex: number;
}

// 快捷标签
export const QUICK_TAGS = [
  { id: 'math', label: '数学', emoji: '📐' },
  { id: 'coding', label: '编程', emoji: '💻' },
  { id: 'ml', label: '机器学习', emoji: '🤖' },
  { id: 'paper', label: '论文', emoji: '📄' },
  { id: 'english', label: '英语', emoji: '🇬🇧' },
  { id: 'project', label: '项目', emoji: '🛠️' },
];
