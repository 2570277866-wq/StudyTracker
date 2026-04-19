import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppData } from '../types';
import { calculateProgress } from '../utils/data';

const { width } = Dimensions.get('window');

interface Props {
  data: AppData;
}

export default function StatsScreen({ data }: Props) {
  // 计算统计数据
  const stats = useMemo(() => {
    const totalDays = data.records.length;

    // 本周打卡
    const today = new Date();
    const dayOfWeek = today.getDay() || 7;
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - dayOfWeek + 1);
    weekStart.setHours(0, 0, 0, 0);

    const thisWeekCount = data.records.filter(r => {
      const recordDate = new Date(r.date);
      return recordDate >= weekStart;
    }).length;

    // 总学习时长（估算每天1小时）
    const totalHours = totalDays;

    // 已完成目标
    let completedGoals = 0;
    let totalGoals = 0;
    data.stages.forEach(stage => {
      stage.goals.forEach(goal => {
        totalGoals++;
        if (goal.completed) completedGoals++;
      });
    });

    return { totalDays, thisWeekCount, totalHours, completedGoals, totalGoals };
  }, [data]);

  // 本周柱状图数据
  const weekData = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay() || 7;
    const result = [];

    for (let i = 1; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - dayOfWeek + i);
      const dateStr = date.toISOString().split('T')[0];
      const hasRecord = data.records.some(r => r.date === dateStr);
      result.push({ day: i, hasRecord });
    }

    return result;
  }, [data]);

  const progress = calculateProgress(data.stages);
  const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>学习统计</Text>
        <Text style={styles.headerSubtitle}>记录你的每一次进步</Text>
      </View>

      {/* 统计卡片 */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Ionicons name="calendar" size={24} color="#6366f1" />
          <Text style={styles.statValue}>{stats.totalDays}</Text>
          <Text style={styles.statLabel}>累计打卡天数</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="today" size={24} color="#f59e0b" />
          <Text style={styles.statValue}>{stats.thisWeekCount}</Text>
          <Text style={styles.statLabel}>本周打卡</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="time" size={24} color="#10b981" />
          <Text style={styles.statValue}>{stats.totalHours}</Text>
          <Text style={styles.statLabel}>总学习时长(小时)</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="flag" size={24} color="#ef4444" />
          <Text style={styles.statValue}>{stats.completedGoals}</Text>
          <Text style={styles.statLabel}>已完成目标</Text>
        </View>
      </View>

      {/* 学习趋势图 */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>📈 本周学习趋势</Text>
        <View style={styles.chartContainer}>
          {weekData.map((item, index) => (
            <View key={index} style={styles.barContainer}>
              <View
                style={[
                  styles.bar,
                  {
                    height: item.hasRecord ? 60 + Math.random() * 40 : 15,
                    backgroundColor: item.hasRecord ? '#6366f1' : '#e5e7eb',
                  },
                ]}
              />
              <Text style={styles.barLabel}>{weekDays[index]}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 阶段完成情况 */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>🎯 阶段完成情况</Text>
        <View style={styles.stagesProgress}>
          {data.stages.map((stage, index) => {
            const stageProgress = calculateProgress([stage]);
            return (
              <View key={stage.id} style={styles.stageProgressItem}>
                <View style={styles.stageProgressHeader}>
                  <Text style={styles.stageProgressName}>{stage.name}</Text>
                  <Text style={styles.stageProgressPercent}>{stageProgress}%</Text>
                </View>
                <View style={styles.stageProgressBar}>
                  <View
                    style={[styles.stageProgressFill, { width: `${stageProgress}%` }]}
                  />
                </View>
              </View>
            );
          })}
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
  header: {
    padding: 16,
    paddingTop: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 8,
  },
  statCard: {
    width: (width - 56) / 2,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  chartCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 20,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingHorizontal: 8,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  bar: {
    width: 28,
    borderRadius: 6,
  },
  barLabel: {
    fontSize: 11,
    color: '#9ca3af',
  },
  stagesProgress: {
    gap: 16,
  },
  stageProgressItem: {
    gap: 8,
  },
  stageProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stageProgressName: {
    fontSize: 14,
    color: '#374151',
  },
  stageProgressPercent: {
    fontSize: 13,
    color: '#6366f1',
    fontWeight: '500',
  },
  stageProgressBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
  },
  stageProgressFill: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 3,
  },
  bottomPadding: {
    height: 100,
  },
});
