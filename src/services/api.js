const API_BASE_URL = 'http://localhost:8000/api/sensors';

class ApiService {
  async getDashboardStats() {
    try {
      const response = await fetch(`${API_BASE_URL}/stats/dashboard`);
      if (!response.ok) throw new Error('Failed to fetch dashboard stats');
      return await response.json();
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  }

  async getLatestReadings(limit = null) {
    try {
      const url = limit !== null
        ? `${API_BASE_URL}/readings/latest?limit=${limit}`
        : `${API_BASE_URL}/readings/latest`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch latest readings');
      return await response.json();
    } catch (error) {
      console.error('Error fetching latest readings:', error);
      throw error;
    }
  }

  async getHourlyStatistics(hours = 24) {
    try {
      const response = await fetch(`${API_BASE_URL}/stats/hourly?hours=${hours}`);
      if (!response.ok) throw new Error('Failed to fetch hourly stats');
      return await response.json();
    } catch (error) {
      console.error('Error fetching hourly stats:', error);
      throw error;
    }
  }

  async getDailyStatistics(days = 7) {
    try {
      const response = await fetch(`${API_BASE_URL}/stats/daily?days=${days}`);
      if (!response.ok) throw new Error('Failed to fetch daily stats');
      return await response.json();
    } catch (error) {
      console.error('Error fetching daily stats:', error);
      throw error;
    }
  }

  async getAlerts(activeOnly = true, limit = null) {
    try {
      const url = limit !== null
        ? `${API_BASE_URL}/alerts?active_only=${activeOnly}&limit=${limit}`
        : `${API_BASE_URL}/alerts?active_only=${activeOnly}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch alerts');
      return await response.json();
    } catch (error) {
      console.error('Error fetching alerts:', error);
      throw error;
    }
  }

  async resolveAlert(alertId) {
    try {
      const response = await fetch(`${API_BASE_URL}/alerts/${alertId}/resolve`, {
        method: 'PATCH'
      });
      if (!response.ok) throw new Error('Failed to resolve alert');
      return await response.json();
    } catch (error) {
      console.error('Error resolving alert:', error);
      throw error;
    }
  }

  async getAnomalies(limit = 50) {
    try {
      const response = await fetch(`${API_BASE_URL}/anomalies?limit=${limit}`);
      if (!response.ok) throw new Error('Failed to fetch anomalies');
      return await response.json();
    } catch (error) {
      console.error('Error fetching anomalies:', error);
      throw error;
    }
  }

  async getFuturePredictions(steps = 6) {
    try {
      const response = await fetch(`${API_BASE_URL}/predictions/future?steps=${steps}`);
      if (!response.ok) throw new Error('Failed to fetch predictions');
      return await response.json();
    } catch (error) {
      console.error('Error fetching predictions:', error);
      throw error;
    }
  }

  async getPredictionValidation() {
    try {
      const response = await fetch(`${API_BASE_URL}/predictions/validation`);
      if (!response.ok) throw new Error('Failed to fetch prediction validation');
      return await response.json();
    } catch (error) {
      console.error('Error fetching prediction validation:', error);
      throw error;
    }
  }

  async generateConsumptionReport(startDate, endDate, periodType = 'hourly') {
    try {
      const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
        period_type: periodType
      });

      // La ruta de reportes está en /api/sensors/reports (no duplicar el prefijo)
      const response = await fetch(`http://localhost:8000/api/sensors/reports/consumption?${params}`, {
        method: 'POST'
      });

      if (!response.ok) throw new Error('Failed to generate report');
      return await response.json();
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  }

  async generateComparativeReport(period1Start, period1End, period2Start, period2End) {
    try {
      const params = new URLSearchParams({
        period1_start: period1Start,
        period1_end: period1End,
        period2_start: period2Start,
        period2_end: period2End
      });

      const response = await fetch(`${API_BASE_URL}/reports/comparative?${params}`, {
        method: 'POST'
      });

      if (!response.ok) throw new Error('Failed to generate comparative report');
      return await response.json();
    } catch (error) {
      console.error('Error generating comparative report:', error);
      throw error;
    }
  }
}

export default new ApiService();
