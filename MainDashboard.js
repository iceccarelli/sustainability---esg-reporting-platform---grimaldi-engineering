import React, { useContext, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Dimensions,
  Modal
} from 'react-native';
import { AppContext } from './AppContext';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';

export default function MainDashboard({ navigation }) {
  const { 
    user, 
    logout, 
    esgReports, 
    fetchEsgReports, 
    carbonTracking, 
    fetchCarbonTracking,
    auditTrails,
    fetchAuditTrails,
    generateEsgReport,
    calculateCarbonFootprint,
    loading 
  } = useContext(AppContext);
  
  const [refreshing, setRefreshing] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [carbonReport, setCarbonReport] = useState(null);

  // Fetch ESG reports on component mount
  useEffect(() => {
    fetchEsgReports();
  }, []);

  // Fetch carbon tracking data when a report is selected
  useEffect(() => {
    if (selectedReport) {
      fetchCarbonTracking(selectedReport.assetId);
      fetchAuditTrails(selectedReport.id);
    }
  }, [selectedReport]);

  // Handle refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchEsgReports();
    if (selectedReport) {
      fetchCarbonTracking(selectedReport.assetId);
      fetchAuditTrails(selectedReport.id);
    }
    setRefreshing(false);
  };

  // Handle report selection
  const handleReportSelect = (report) => {
    setSelectedReport(report);
    setCarbonReport(null);
  };

  // Handle carbon footprint calculation
  const handleCalculateFootprint = async () => {
    if (selectedReport) {
      const startDate = '2025-03-01';
      const endDate = '2025-03-31';
      const report = await calculateCarbonFootprint(selectedReport.assetId, startDate, endDate);
      setCarbonReport(report);
    }
  };

  // Get compliance status color
  const getComplianceColor = (status) => {
    return status === 'Compliant' ? '#4CAF50' : '#F44336';
  };

  // Prepare carbon tracking chart data
  const getCarbonChartData = () => {
    if (!carbonTracking || carbonTracking.length === 0) {
      return {
        labels: ["No Data"],
        datasets: [{ data: [0] }]
      };
    }

    return {
      labels: carbonTracking.map(item => item.timestamp.split('T')[0].substring(5)), // MM-DD format
      datasets: [
        {
          data: carbonTracking.map(item => item.co2Emissions),
          color: (opacity = 1) => `rgba(0, 170, 136, ${opacity})`,
          strokeWidth: 2
        }
      ],
      legend: ["CO2 Emissions (tons)"]
    };
  };

  // Prepare ESG scores chart data
  const getEsgScoresData = () => {
    if (!selectedReport) {
      return {
        labels: ["E", "S", "G"],
        data: [0, 0, 0]
      };
    }

    return {
      labels: ["Environmental", "Social", "Governance"],
      data: [
        selectedReport.environmentalScore / 100,
        selectedReport.socialScore / 100,
        selectedReport.governanceScore / 100
      ]
    };
  };

  // Prepare ESG comparison chart data
  const getEsgComparisonData = () => {
    return {
      labels: ["Environmental", "Social", "Governance"],
      datasets: [
        {
          data: [85, 78, 92], // Industry average (mock data)
          color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`,
        },
        {
          data: selectedReport ? [selectedReport.environmentalScore, selectedReport.socialScore, selectedReport.governanceScore] : [0, 0, 0],
          color: (opacity = 1) => `rgba(0, 170, 136, ${opacity})`,
        }
      ],
      legend: ["Industry Avg", "Your Company"]
    };
  };

  return (
    <Modal>
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>EcoInsight ESG™</Text>
          <Text style={styles.headerSubtitle}>Welcome, {user?.name}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ESG Reports Overview</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {esgReports.map((report, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.reportCard,
                  selectedReport?.id === report.id && styles.selectedReportCard
                ]}
                onPress={() => handleReportSelect(report)}
              >
                <View 
                  style={[
                    styles.complianceBadge, 
                    { backgroundColor: getComplianceColor(report.complianceStatus) }
                  ]} 
                >
                  <Text style={styles.complianceText}>{report.complianceStatus}</Text>
                </View>
                <Text style={styles.reportAssetId}>Asset ID: {report.assetId}</Text>
                <Text style={styles.reportDate}>Report Date: {report.reportDate}</Text>
                <View style={styles.scoreContainer}>
                  <View style={styles.scoreItem}>
                    <Text style={styles.scoreLabel}>E</Text>
                    <Text style={styles.scoreValue}>{report.environmentalScore}</Text>
                  </View>
                  <View style={styles.scoreItem}>
                    <Text style={styles.scoreLabel}>S</Text>
                    <Text style={styles.scoreValue}>{report.socialScore}</Text>
                  </View>
                  <View style={styles.scoreItem}>
                    <Text style={styles.scoreLabel}>G</Text>
                    <Text style={styles.scoreValue}>{report.governanceScore}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {selectedReport && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>ESG Score Breakdown</Text>
              <View style={styles.chartContainer}>
                <PieChart
                  data={[
                    {
                      name: 'Environmental',
                      score: selectedReport.environmentalScore,
                      color: '#00AA88',
                      legendFontColor: '#7F7F7F',
                      legendFontSize: 12
                    },
                    {
                      name: 'Social',
                      score: selectedReport.socialScore,
                      color: '#4ECDC4',
                      legendFontColor: '#7F7F7F',
                      legendFontSize: 12
                    },
                    {
                      name: 'Governance',
                      score: selectedReport.governanceScore,
                      color: '#1A535C',
                      legendFontColor: '#7F7F7F',
                      legendFontSize: 12
                    },
                  ]}
                  width={Dimensions.get('window').width - 40}
                  height={220}
                  chartConfig={{
                    backgroundColor: '#ffffff',
                    backgroundGradientFrom: '#ffffff',
                    backgroundGradientTo: '#ffffff',
                    color: (opacity = 1) => `rgba(0, 170, 136, ${opacity})`,
                  }}
                  accessor="score"
                  backgroundColor="transparent"
                  paddingLeft="15"
                  absolute
                />
              </View>

              <View style={styles.comparisonContainer}>
                <Text style={styles.comparisonTitle}>Comparison to Industry Average</Text>
                <BarChart
                  data={getEsgComparisonData()}
                  width={Dimensions.get('window').width - 40}
                  height={220}
                  yAxisSuffix=""
                  chartConfig={{
                    backgroundColor: '#ffffff',
                    backgroundGradientFrom: '#ffffff',
                    backgroundGradientTo: '#ffffff',
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    style: {
                      borderRadius: 16
                    },
                    barPercentage: 0.5,
                  }}
                  style={styles.chart}
                />
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Carbon Emissions Tracking</Text>
              <View style={styles.chartContainer}>
                <LineChart
                  data={getCarbonChartData()}
                  width={Dimensions.get('window').width - 40}
                  height={220}
                  chartConfig={{
                    backgroundColor: '#ffffff',
                    backgroundGradientFrom: '#ffffff',
                    backgroundGradientTo: '#ffffff',
                    decimalPlaces: 1,
                    color: (opacity = 1) => `rgba(0, 170, 136, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    style: {
                      borderRadius: 16
                    },
                    propsForDots: {
                      r: '6',
                      strokeWidth: '2',
                      stroke: '#ffa726'
                    }
                  }}
                  bezier
                  style={styles.chart}
                />
              </View>

              {carbonReport && (
                <View style={styles.carbonReportContainer}>
                  <Text style={styles.carbonReportTitle}>Carbon Footprint Report</Text>
                  <View style={styles.carbonReportContent}>
                    <View style={styles.carbonReportItem}>
                      <Text style={styles.carbonReportLabel}>Total Emissions:</Text>
                      <Text style={styles.carbonReportValue}>{carbonReport.totalEmissions.toFixed(2)} tons CO2</Text>
                    </View>
                    <View style={styles.carbonReportItem}>
                      <Text style={styles.carbonReportLabel}>Daily Average:</Text>
                      <Text style={styles.carbonReportValue}>{carbonReport.avgDailyEmissions.toFixed(2)} tons CO2</Text>
                    </View>
                    <View style={styles.carbonReportItem}>
                      <Text style={styles.carbonReportLabel}>Comparison to Previous:</Text>
                      <Text style={styles.carbonReportValue}>{carbonReport.comparisonToPrevious}</Text>
                    </View>
                    <Text style={styles.recommendationsTitle}>Recommendations:</Text>
                    {carbonReport.recommendations.map((recommendation, index) => (
                      <Text key={index} style={styles.recommendationItem}>• {recommendation}</Text>
                    ))}
                  </View>
                </View>
              )}

              <TouchableOpacity 
                style={styles.calculateButton}
                onPress={handleCalculateFootprint}
              >
                <Text style={styles.calculateButtonText}>Calculate Carbon Footprint</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Audit Trail</Text>
              {auditTrails && auditTrails.length > 0 ? (
                auditTrails.map((audit, index) => (
                  <View key={index} style={styles.auditItem}>
                    <View style={styles.auditHeader}>
                      <Text style={styles.auditId}>{audit.id}</Text>
                      <Text style={styles.auditDate}>{new Date(audit.timestamp).toLocaleDateString()}</Text>
                    </View>
                    <Text style={styles.auditAuditor}>Auditor: {audit.auditor}</Text>
                    <Text style={styles.auditFindings}>Findings: {audit.findings}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noDataText}>No audit trails available</Text>
              )}
            </View>
          </>
        )}

        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => generateEsgReport('A001')}
          >
            <Text style={styles.actionButtonText}>Generate New Report</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Export to PDF</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sustainability Overview</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>A+</Text>
              <Text style={styles.statLabel}>ESG Rating</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>-15%</Text>
              <Text style={styles.statLabel}>Carbon YoY</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>100%</Text>
              <Text style={styles.statLabel}>Compliance</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: '#00AA88',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
  },
  logoutButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  section: {
    marginHorizontal: 20,
    marginVertical: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  reportCard: {
    width: 200,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#eee',
    position: 'relative',
  },
  selectedReportCard: {
    borderColor: '#00AA88',
    backgroundColor: '#F0FFF8',
  },
  complianceBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  complianceText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#fff',
  },
  reportAssetId: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  reportDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 15,
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scoreItem: {
    alignItems: 'center',
    flex: 1,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00AA88',
    marginBottom: 5,
  },
  scoreValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  chart: {
    borderRadius: 16,
    marginVertical: 8,
  },
  comparisonContainer: {
    marginTop: 20,
  },
  comparisonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  carbonReportContainer: {
    backgroundColor: '#F0FFF8',
    borderRadius: 10,
    padding: 15,
    marginTop: 15,
    borderWidth: 1,
    borderColor: 'rgba(0, 170, 136, 0.2)',
  },
  carbonReportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00AA88',
    marginBottom: 10,
  },
  carbonReportContent: {
    marginTop: 5,
  },
  carbonReportItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  carbonReportLabel: {
    width: 150,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  carbonReportValue: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
  },
  recommendationItem: {
    fontSize: 14,
    color: '#333',
    marginBottom: 3,
    paddingLeft: 5,
  },
  calculateButton: {
    backgroundColor: '#00AA88',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 15,
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  auditItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  auditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  auditId: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  auditDate: {
    fontSize: 12,
    color: '#666',
  },
  auditAuditor: {
    fontSize: 14,
    marginBottom: 5,
  },
  auditFindings: {
    fontSize: 14,
    color: '#333',
  },
  noDataText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    backgroundColor: '#00AA88',
    borderRadius: 8,
    padding: 12,
    flex: 0.48,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginHorizontal: 5,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00AA88',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});
