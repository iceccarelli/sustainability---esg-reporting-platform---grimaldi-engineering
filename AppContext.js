import React, { createContext, useState, useEffect } from 'react';

// Create the context
export const AppContext = createContext();

// Create the provider component
export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [esgReports, setEsgReports] = useState([]);
  const [carbonTracking, setCarbonTracking] = useState([]);
  const [auditTrails, setAuditTrails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Mock login function
  const login = (email, password) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      if (email === 'demo@example.com' && password === 'password') {
        const userData = {
          id: '1',
          name: 'Demo User',
          email: 'demo@example.com',
          role: 'ESG Compliance Officer',
          company: 'EcoInsight ESG'
        };
        setUser(userData);
        setIsAuthenticated(true);
        setError(null);
      } else {
        setError('Invalid credentials');
      }
      setLoading(false);
    }, 1500);
  };

  // Mock logout function
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  // Mock function to fetch ESG reports
  const fetchEsgReports = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockReports = [
        { id: 'ESG001', assetId: 'A001', environmentalScore: 85, socialScore: 78, governanceScore: 92, complianceStatus: 'Compliant', reportDate: '2025-01-15' },
        { id: 'ESG002', assetId: 'A002', environmentalScore: 72, socialScore: 81, governanceScore: 88, complianceStatus: 'Compliant', reportDate: '2025-02-10' },
        { id: 'ESG003', assetId: 'A003', environmentalScore: 65, socialScore: 75, governanceScore: 80, complianceStatus: 'Non-Compliant', reportDate: '2025-03-05' },
        { id: 'ESG004', assetId: 'A004', environmentalScore: 90, socialScore: 85, governanceScore: 95, complianceStatus: 'Compliant', reportDate: '2025-03-25' },
      ];
      setEsgReports(mockReports);
      setLoading(false);
    }, 1000);
  };

  // Mock function to fetch carbon tracking data
  const fetchCarbonTracking = (assetId) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockCarbonData = [
        { id: 'CT001', assetId, timestamp: '2025-03-01T00:00:00', co2Emissions: 125.5, source: 'Electricity' },
        { id: 'CT002', assetId, timestamp: '2025-03-02T00:00:00', co2Emissions: 130.2, source: 'Electricity' },
        { id: 'CT003', assetId, timestamp: '2025-03-03T00:00:00', co2Emissions: 128.7, source: 'Electricity' },
        { id: 'CT004', assetId, timestamp: '2025-03-04T00:00:00', co2Emissions: 135.1, source: 'Electricity' },
        { id: 'CT005', assetId, timestamp: '2025-03-05T00:00:00', co2Emissions: 132.8, source: 'Electricity' },
        { id: 'CT006', assetId, timestamp: '2025-03-06T00:00:00', co2Emissions: 127.3, source: 'Electricity' },
        { id: 'CT007', assetId, timestamp: '2025-03-07T00:00:00', co2Emissions: 124.9, source: 'Electricity' },
      ];
      setCarbonTracking(mockCarbonData);
      setLoading(false);
    }, 1000);
  };

  // Mock function to fetch audit trails
  const fetchAuditTrails = (reportId) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockAuditTrails = [
        { id: 'AT001', reportId, auditor: 'John Smith', findings: 'All metrics within acceptable range', timestamp: '2025-03-10T14:30:00' },
        { id: 'AT002', reportId, auditor: 'Jane Doe', findings: 'Carbon emissions slightly above target', timestamp: '2025-03-15T11:15:00' },
        { id: 'AT003', reportId, auditor: 'System', findings: 'Automated compliance check passed', timestamp: '2025-03-20T09:00:00' },
      ];
      setAuditTrails(mockAuditTrails);
      setLoading(false);
    }, 1000);
  };

  // Generate ESG report function
  const generateEsgReport = (assetId) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Generate random scores for demo
      const environmentalScore = Math.floor(Math.random() * 30) + 70; // 70-99
      const socialScore = Math.floor(Math.random() * 30) + 70; // 70-99
      const governanceScore = Math.floor(Math.random() * 30) + 70; // 70-99
      const complianceStatus = (environmentalScore + socialScore + governanceScore) / 3 >= 75 ? 'Compliant' : 'Non-Compliant';
      
      // Create new report
      const newReport = {
        id: `ESG${Math.floor(Math.random() * 10000)}`,
        assetId,
        environmentalScore,
        socialScore,
        governanceScore,
        complianceStatus,
        reportDate: new Date().toISOString().split('T')[0]
      };
      
      setEsgReports([newReport, ...esgReports]);
      setLoading(false);
      return { success: true, report: newReport };
    }, 2000);
  };

  // Calculate carbon footprint function
  const calculateCarbonFootprint = (assetId, startDate, endDate) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Calculate total emissions
      const totalEmissions = carbonTracking
        .filter(item => item.assetId === assetId)
        .reduce((sum, item) => sum + item.co2Emissions, 0);
      
      // Calculate average daily emissions
      const avgDailyEmissions = totalEmissions / carbonTracking.length;
      
      // Generate report
      const report = {
        assetId,
        period: { startDate, endDate },
        totalEmissions,
        avgDailyEmissions,
        comparisonToPrevious: '-3.5%', // Mock data
        recommendations: [
          'Optimize energy usage during peak hours',
          'Consider renewable energy sources',
          'Implement smart building controls'
        ]
      };
      
      setLoading(false);
      return { success: true, report };
    }, 1500);
  };

  // Values to be provided to consuming components
  const contextValue = {
    user,
    isAuthenticated,
    esgReports,
    carbonTracking,
    auditTrails,
    loading,
    error,
    login,
    logout,
    fetchEsgReports,
    fetchCarbonTracking,
    fetchAuditTrails,
    generateEsgReport,
    calculateCarbonFootprint
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};
