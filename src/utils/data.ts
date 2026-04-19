import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData, Stage, Record } from '../types';

const STORAGE_KEY = 'study_tracker_data';

export const DEFAULT_STAGES: Stage[] = [
  {
    id: 'stage-1',
    name: '大一上学期',
    desc: '打牢基础：编程 + 数学',
    order: 1,
    goals: [
      { id: 'g1', text: '掌握 Python 基础语法', completed: false },
      { id: 'g2', text: '完成高数上册', completed: false },
      { id: 'g3', text: '完成线代基础', completed: false },
      { id: 'g4', text: '刷完 LeetCode Hot100 (部分)', completed: false },
    ],
  },
  {
    id: 'stage-2',
    name: '大一下学期',
    desc: '深入编程 + 开始接触 ML',
    order: 2,
    goals: [
      { id: 'g5', text: '学习 C++ 基础', completed: false },
      { id: 'g6', text: '完成高数下册', completed: false },
      { id: 'g7', text: '概率论入门', completed: false },
      { id: 'g8', text: '完成 CS61A 或类似课程', completed: false },
    ],
  },
  {
    id: 'stage-3',
    name: '大二上学期',
    desc: '机器学习入门 + 视觉基础',
    order: 3,
    goals: [
      { id: 'g9', text: '吴恩达 ML 课程', completed: false },
      { id: 'g10', text: 'CS231n 课程', completed: false },
      { id: 'g11', text: 'PyTorch 入门', completed: false },
    ],
  },
  {
    id: 'stage-4',
    name: '大二下学期',
    desc: '大模型入门 + 强化学习',
    order: 4,
    goals: [
      { id: 'g12', text: 'CS224n 课程', completed: false },
      { id: 'g13', text: 'Attention 机制理解', completed: false },
      { id: 'g14', text: '强化学习基础', completed: false },
    ],
  },
  {
    id: 'stage-5',
    name: '大三',
    desc: '深入 + 项目实践',
    order: 5,
    goals: [
      { id: 'g15', text: '参与科研项目', completed: false },
      { id: 'g16', text: '微调开源模型', completed: false },
      { id: 'g17', text: '机器人仿真入门', completed: false },
    ],
  },
  {
    id: 'stage-6',
    name: '大四',
    desc: '产出 + 就业/深造准备',
    order: 6,
    goals: [
      { id: 'g18', text: '完成毕业设计', completed: false },
      { id: 'g19', text: '发表论文 (可选)', completed: false },
      { id: 'g20', text: '准备面试/申请材料', completed: false },
    ],
  },
];

export const DEFAULT_DATA: AppData = {
  stages: DEFAULT_STAGES,
  records: [],
  settings: {
    dailyGoal: 3,
  },
  currentStageIndex: 0,
};

// 从本地加载数据
export async function loadData(): Promise<AppData> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (json) {
      return JSON.parse(json);
    }
    return DEFAULT_DATA;
  } catch (error) {
    console.error('Failed to load data:', error);
    return DEFAULT_DATA;
  }
}

// 保存数据到本地
export async function saveData(data: AppData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save data:', error);
  }
}

// 获取今日日期字符串
export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

// 获取当前时间字符串
export function getCurrentTimeString(): string {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

// 格式化日期
export function formatDate(dateString: string): { day: string; month: string; weekday: string } {
  const date = new Date(dateString);
  return {
    day: date.getDate().toString(),
    month: `${date.getMonth() + 1}月`,
    weekday: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()],
  };
}

// 计算连续打卡天数
export function calculateStreak(records: Record[]): number {
  if (records.length === 0) return 0;

  const sortedRecords = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let currentDate = new Date(today);

  // 如果今天还没打卡，从昨天开始算
  const todayStr = getTodayString();
  if (!records.some(r => r.date === todayStr)) {
    currentDate.setDate(currentDate.getDate() - 1);
  }

  while (true) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const hasRecord = records.some(r => r.date === dateStr);

    if (hasRecord) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// 计算总体进度
export function calculateProgress(stages: Stage[]): number {
  let completed = 0;
  let total = 0;

  stages.forEach(stage => {
    stage.goals.forEach(goal => {
      total++;
      if (goal.completed) completed++;
    });
  });

  return total > 0 ? Math.round((completed / total) * 100) : 0;
}
