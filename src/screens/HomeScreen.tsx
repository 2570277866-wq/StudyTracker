import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AppData, Record, QUICK_TAGS } from '../types';
import {
  getTodayString,
  getCurrentTimeString,
  calculateStreak,
  calculateProgress,
  formatDate,
  saveData,
} from '../utils/data';

interface Props {
  data: AppData;
  onDataChange: (data: AppData) => void;
  onSwitchTab: (tab: string) => void;
}

export default function HomeScreen({ data, onDataChange, onSwitchTab }: Props) {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  const [streak, setStreak] = useState(0);
  const [progress, setProgress] = useState(0);
  const today = new Date();
  const todayStr = getTodayString();

  useEffect(() => {
    const checked = data.records.some(r => r.date === todayStr);
    setHasCheckedIn(checked);
    setStreak(calculateStreak(data.records));
    setProgress(calculateProgress(data.stages));
  }, [data, todayStr]);

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  const handleCheckIn = () => {
    const tags = selectedTags.length > 0 ? selectedTags : ['学习'];
    const tagsLabel = tags.map(id => QUICK_TAGS.find(t => t.id === id)?.label || '学习');

    const newRecord: Record = {
      id: `record-${Date.now()}`,
      date: todayStr,
      tags: tagsLabel,
      time: getCurrentTimeString(),
    };

    const newData = {
      ...data,
      records: [...data.records, newRecord],
    };

    onDataChange(newData);
    saveData(newData);
  };

  const streakMessage = () => {
    if (streak === 0) return '今天开始你的学习之旅吧！';
    if (streak === 1) return '保持势头，别断档！';
    if (streak === 2) return '不错不错，继续保持！';
    if (streak <= 5) return '太棒了，坚持就是胜利！';
    return '学习达人就是你！';
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* 连续打卡 Banner */}
      <LinearGradient
        colors={['#6366f1', '#818cf8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.streakBanner}
      >
        <View style={styles.streakContent}>
          <View style={styles.streakText}>
            <Text style={styles.streakTitle}>🔥 连续打卡 {streak} 天</Text>
            <Text style={styles.streakSubtitle}>{streakMessage()}</Text>
          </View>
          <Text style={styles.streakEmoji}>🔥</Text>
        </View>
      </LinearGradient>

      {/* 打卡卡片 */}
      <View style={styles.card}>
        <Text style={styles.dateText}>
          {today.getFullYear()}年{today.getMonth() + 1}月{today.getDate()}日 · {formatDate(todayStr).weekday}
        </Text>
        <Text style={styles.checkinPrompt}>
          {hasCheckedIn ? '今天已完成学习打卡！' : '今天学习了吗？'}
        </Text>

        <TouchableOpacity
          style={[styles.checkinBtn, hasCheckedIn && styles.checkinBtnDone]}
          onPress={handleCheckIn}
          disabled={hasCheckedIn}
        >
          <Ionicons
            name={hasCheckedIn ? 'checkmark-circle' : 'create-outline'}
            size={22}
            color="#fff"
          />
          <Text style={styles.checkinBtnText}>
            {hasCheckedIn ? '已完成打卡' : '立即打卡'}
          </Text>
        </TouchableOpacity>

        {/* 快捷标签 */}
        <View style={styles.quickSection}>
          <Text style={styles.quickLabel}>快速标记（可多选）</Text>
          <View style={styles.quickTags}>
            {QUICK_TAGS.map(tag => (
              <TouchableOpacity
                key={tag.id}
                style={[styles.quickTag, selectedTags.includes(tag.id) && styles.quickTagSelected]}
                onPress={() => toggleTag(tag.id)}
              >
                <Text style={styles.quickTagEmoji}>{tag.emoji}</Text>
                <Text style={[styles.quickTagText, selectedTags.includes(tag.id) && styles.quickTagTextSelected]}>
                  {tag.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* 进度卡片 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>学习总进度</Text>
        <Text style={styles.cardSubtitle}>按阶段追踪你的成长</Text>

        <View style={styles.progressContainer}>
          <View style={styles.progressRing}>
            <View style={styles.progressBackground} />
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
            <View style={styles.progressCenter}>
              <Text style={styles.progressPercent}>{progress}%</Text>
              <Text style={styles.progressLabel}>已完成</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 快捷操作 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>快捷操作</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => onSwitchTab('stages')}
          >
            <Ionicons name="add-circle-outline" size={20} color="#6366f1" />
            <Text style={styles.actionBtnText}>添加目标</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => onSwitchTab('records')}
          >
            <Ionicons name="stats-chart-outline" size={20} color="#6366f1" />
            <Text style={styles.actionBtnText}>查看记录</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  streakBanner: {
    margin: 16,
    borderRadius: 16,
    padding: 20,
  },
  streakContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streakText: {
    flex: 1,
  },
  streakTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  streakSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  streakEmoji: {
    fontSize: 40,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  dateText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  checkinPrompt: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
    marginVertical: 16,
  },
  checkinBtn: {
    backgroundColor: '#6366f1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  checkinBtnDone: {
    backgroundColor: '#10b981',
  },
  checkinBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  quickSection: {
    marginTop: 20,
  },
  quickLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 12,
  },
  quickTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
    gap: 6,
  },
  quickTagSelected: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  quickTagEmoji: {
    fontSize: 14,
  },
  quickTagText: {
    fontSize: 13,
    color: '#4b5563',
  },
  quickTagTextSelected: {
    color: '#fff',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#9ca3af',
    marginBottom: 20,
  },
  progressContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  progressRing: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBackground: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 10,
    borderColor: '#e5e7eb',
  },
  progressFill: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 10,
    borderColor: '#6366f1',
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    transform: [{ rotate: '-45deg' }],
  },
  progressCenter: {
    alignItems: 'center',
  },
  progressPercent: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1f2937',
  },
  progressLabel: {
    fontSize: 12,
    color: '#9ca3af',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  actionBtnText: {
    fontSize: 14,
    color: '#4b5563',
    fontWeight: '500',
  },
  bottomPadding: {
    height: 100,
  },
});
