import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from './src/screens/HomeScreen';
import StagesScreen from './src/screens/StagesScreen';
import StatsScreen from './src/screens/StatsScreen';
import RecordsScreen from './src/screens/RecordsScreen';
import { AppData } from './src/types';
import { loadData, DEFAULT_DATA } from './src/utils/data';

type TabName = 'home' | 'stages' | 'stats' | 'records';

export default function App() {
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData().then(loadedData => {
      setData(loadedData);
      setLoading(false);
    });
  }, []);

  const handleDataChange = (newData: AppData) => {
    setData(newData);
  };

  const tabs = [
    { name: 'home' as TabName, label: '首页', icon: 'home-outline', iconActive: 'home' },
    { name: 'stages' as TabName, label: '阶段', icon: 'book-outline', iconActive: 'book' },
    { name: 'stats' as TabName, label: '统计', icon: 'stats-chart-outline', iconActive: 'stats-chart' },
    { name: 'records' as TabName, label: '记录', icon: 'document-text-outline', iconActive: 'document-text' },
  ];

  const renderScreen = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomeScreen
            data={data}
            onDataChange={handleDataChange}
            onSwitchTab={(tab) => setActiveTab(tab as TabName)}
          />
        );
      case 'stages':
        return <StagesScreen data={data} onDataChange={handleDataChange} />;
      case 'stats':
        return <StatsScreen data={data} />;
      case 'records':
        return <RecordsScreen data={data} />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* 顶部导航栏 */}
      <View style={styles.navbar}>
        <View style={styles.navbarBrand}>
          <Text style={styles.navbarEmoji}>✨</Text>
          <Text style={styles.navbarTitle}>学习记录</Text>
        </View>
      </View>

      {/* 主内容区 */}
      <View style={styles.content}>{renderScreen()}</View>

      {/* 底部导航栏 */}
      <View style={styles.bottomNav}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.name}
            style={styles.navItem}
            onPress={() => setActiveTab(tab.name)}
          >
            <Ionicons
              name={activeTab === tab.name ? tab.iconActive as any : tab.icon as any}
              size={24}
              color={activeTab === tab.name ? '#6366f1' : '#9ca3af'}
            />
            <Text
              style={[
                styles.navLabel,
                activeTab === tab.name && styles.navLabelActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  navbar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  navbarBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navbarEmoji: {
    fontSize: 20,
  },
  navbarTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6366f1',
  },
  content: {
    flex: 1,
  },
  bottomNav: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingBottom: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navLabel: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '500',
  },
  navLabelActive: {
    color: '#6366f1',
  },
});
