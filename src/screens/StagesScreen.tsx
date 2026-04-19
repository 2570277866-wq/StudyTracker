import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppData, Stage, Goal } from '../types';
import { saveData, calculateProgress } from '../utils/data';

interface Props {
  data: AppData;
  onDataChange: (data: AppData) => void;
}

export default function StagesScreen({ data, onDataChange }: Props) {
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [newGoalText, setNewGoalText] = useState('');
  const [addGoalModalVisible, setAddGoalModalVisible] = useState(false);

  const handleToggleGoal = (stage: Stage, goalId: string) => {
    const updatedStages = data.stages.map(s => {
      if (s.id === stage.id) {
        return {
          ...s,
          goals: s.goals.map(g =>
            g.id === goalId ? { ...g, completed: !g.completed } : g
          ),
        };
      }
      return s;
    });

    const newData = { ...data, stages: updatedStages };
    onDataChange(newData);
    saveData(newData);

    // 更新选中的阶段
    if (selectedStage) {
      setSelectedStage(updatedStages.find(s => s.id === selectedStage.id) || null);
    }
  };

  const handleAddGoal = () => {
    if (!newGoalText.trim() || !selectedStage) return;

    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      text: newGoalText.trim(),
      completed: false,
    };

    const updatedStages = data.stages.map(s => {
      if (s.id === selectedStage.id) {
        return { ...s, goals: [...s.goals, newGoal] };
      }
      return s;
    });

    const newData = { ...data, stages: updatedStages };
    onDataChange(newData);
    saveData(newData);
    setSelectedStage(updatedStages.find(s => s.id === selectedStage.id) || null);
    setNewGoalText('');
    setAddGoalModalVisible(false);
  };

  const handleAddStage = () => {
    Alert.prompt(
      '添加阶段',
      '请输入阶段名称（如：大一上学期）',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '添加',
          onPress: (name) => {
            if (!name?.trim()) return;
            const newStage: Stage = {
              id: `stage-${Date.now()}`,
              name: name.trim(),
              desc: '',
              order: data.stages.length + 1,
              goals: [],
            };
            const newData = { ...data, stages: [...data.stages, newStage] };
            onDataChange(newData);
            saveData(newData);
          },
        },
      ],
      'plain-text'
    );
  };

  const getStageStatus = (stage: Stage, index: number) => {
    const completedGoals = stage.goals.filter(g => g.completed).length;
    const totalGoals = stage.goals.length;
    const percent = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

    let maxCompleted = 0;
    let currentStageIdx = 0;
    data.stages.forEach((s, i) => {
      const completed = s.goals.filter(g => g.completed).length;
      if (completed > maxCompleted) {
        maxCompleted = completed;
        currentStageIdx = i;
      }
    });

    if (index < currentStageIdx) return { label: '已完成', color: '#10b981', bg: '#d1fae5' };
    if (index === currentStageIdx) return { label: '进行中', color: '#6366f1', bg: '#dbeafe' };
    return { label: '待开始', color: '#9ca3af', bg: '#f3f4f6' };
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>学习阶段</Text>
            <Text style={styles.headerSubtitle}>按学年规划你的大模型 + 具身智能之路</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={handleAddStage}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.stageList}>
          {data.stages.map((stage, index) => {
            const status = getStageStatus(stage, index);
            const progress = calculateProgress([stage]);
            const completedGoals = stage.goals.filter(g => g.completed).length;

            return (
              <TouchableOpacity
                key={stage.id}
                style={styles.stageItem}
                onPress={() => {
                  setSelectedStage(stage);
                  setModalVisible(true);
                }}
              >
                <View style={styles.stageHeader}>
                  <Text style={styles.stageName}>{stage.name}</Text>
                  <View style={[styles.stageBadge, { backgroundColor: status.bg }]}>
                    <Text style={[styles.stageBadgeText, { color: status.color }]}>
                      {status.label}
                    </Text>
                  </View>
                </View>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>
                <Text style={styles.progressText}>
                  {completedGoals}/{stage.goals.length} 目标 · {progress}%
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* 阶段详情弹窗 */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>{selectedStage?.name}</Text>
              <Text style={styles.modalSubtitle}>{selectedStage?.desc}</Text>
            </View>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalTabs}>
            <TouchableOpacity style={[styles.modalTab, styles.modalTabActive]}>
              <Text style={[styles.modalTabText, styles.modalTabTextActive]}>目标列表</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalTab}
              onPress={() => setAddGoalModalVisible(true)}
            >
              <Ionicons name="add-circle-outline" size={16} color="#6366f1" />
              <Text style={styles.modalTabText}>添加目标</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.goalList}>
            {selectedStage?.goals.map(goal => (
              <TouchableOpacity
                key={goal.id}
                style={styles.goalItem}
                onPress={() => selectedStage && handleToggleGoal(selectedStage, goal.id)}
              >
                <View style={[styles.checkbox, goal.completed && styles.checkboxChecked]}>
                  {goal.completed && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <Text style={[styles.goalText, goal.completed && styles.goalTextDone]}>
                  {goal.text}
                </Text>
              </TouchableOpacity>
            ))}
            {selectedStage?.goals.length === 0 && (
              <View style={styles.emptyGoals}>
                <Text style={styles.emptyText}>还没有目标，添加一个吧</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* 添加目标弹窗 */}
      <Modal
        visible={addGoalModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddGoalModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.addGoalOverlay}
          activeOpacity={1}
          onPress={() => setAddGoalModalVisible(false)}
        >
          <View style={styles.addGoalModal}>
            <Text style={styles.addGoalTitle}>添加目标</Text>
            <TextInput
              style={styles.addGoalInput}
              placeholder="例如：完成CS224n课程"
              value={newGoalText}
              onChangeText={setNewGoalText}
              autoFocus
            />
            <View style={styles.addGoalActions}>
              <TouchableOpacity
                style={styles.addGoalCancel}
                onPress={() => setAddGoalModalVisible(false)}
              >
                <Text style={styles.addGoalCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addGoalConfirm} onPress={handleAddGoal}>
                <Text style={styles.addGoalConfirmText}>添加</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stageList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  stageItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  stageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stageName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  stageBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  stageBadgeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'right',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTabs: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  modalTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    gap: 6,
  },
  modalTabActive: {
    backgroundColor: '#6366f1',
  },
  modalTabText: {
    fontSize: 14,
    color: '#6b7280',
  },
  modalTabTextActive: {
    color: '#fff',
    fontWeight: '500',
  },
  goalList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  goalText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
  },
  goalTextDone: {
    textDecorationLine: 'line-through',
    color: '#9ca3af',
  },
  emptyGoals: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  addGoalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  addGoalModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  addGoalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
  addGoalInput: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  addGoalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  addGoalCancel: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  addGoalCancelText: {
    fontSize: 15,
    color: '#6b7280',
    fontWeight: '500',
  },
  addGoalConfirm: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#6366f1',
    alignItems: 'center',
  },
  addGoalConfirmText: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '600',
  },
  bottomPadding: {
    height: 100,
  },
});
