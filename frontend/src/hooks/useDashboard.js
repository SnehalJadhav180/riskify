import { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api';

export function useDashboard() {
  const [data, setData] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API}/analytics`)
      .then((res) => {
        setData(res.data || {});
      })
      .catch(() => {
        setData({});
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  return { data, isLoading };
}

export function useAlerts() {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get(`${API}/alerts`)
      .then((res) => {
        setData(res.data || []);
      })
      .catch(() => {
        setData([]);
      });
  }, []);

  return { data };
}

export function useScoreAll() {
  const mutate = async () => {
    try {
      await axios.post(`${API}/analysis/score-all`);
    } catch (err) {
      console.error(err);
    }
  };

  return { mutate };
}

export function useResolveAlert() {
  const mutate = async (id) => {
    try {
      console.log('Resolving alert:', id);
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  return { mutate };
}
