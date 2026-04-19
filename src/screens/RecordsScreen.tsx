import React from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppData, Record as RecordType } from '../types';
import { formatDate } from '../utils/data';

interface Props {
  data: AppData;
}

export default function RecordsScreen({ data }: Props) {
  const sortedRecords = [...data.records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const renderItem = ({ item }: { item: RecordType }) => {
    const { day, month } = formatDate(item.date);
    const date = new Date(item.date);
    const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()];

    return (
      <View style={styles.recordItem}>
        <View style={styles.recordDate}>
          <Text style={styles.recordDay}>{day}</Text>
          <Text style={styles.recordMonth}>{month}</Text>
        </View>
        <View style={styles.recordContent}>
          <Text style={styles.recordTitle}>完成学习打卡</Text>
          <View style={styles.recordTags}>
            {item.tags.map((tag, index) => (
              <View key={index} style={styles.recordTag}>
                <Text style={styles.recordTagText}>{tag}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.recordTime}>{item.time}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>打卡记录</Text>
        <Text style={styles.headerSubtitle}>每一份努力都值得被记住</Text>
      </View>

      {sortedRecords.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={64} color="#d1d5db" />
          <Text style={styles.emptyText}>还没有打卡记录</Text>
          <Text style={styles.emptySubtext}>开始学习后回来看看吧</Text>
        </View>
      ) : (
        <FlatList
          data={sortedRecords}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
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
  list: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  recordItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    gap: 16,
  },
  recordDate: {
    width: 50,
    alignItems: 'center',
  },
  recordDay: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
  },
  recordMonth: {
    fontSize: 12,
    color: '#9ca3af',
  },
  recordContent: {
    flex: 1,
  },
  recordTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1f2937',
  },
  recordTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  recordTag: {
    backgroundColor: '#818cf8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  recordTagText: {
    fontSize: 12,
    color: '#fff',
  },
  recordTime: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
});
