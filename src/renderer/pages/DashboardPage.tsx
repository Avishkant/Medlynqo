import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  TrendingUp,
  Inventory,
  Warning,
  ErrorOutline,
  Schedule,
  AttachMoney,
} from "@mui/icons-material";

interface DashboardStats {
  todaySales: number;
  todaySalesCount: number;
  totalStockValue: number;
  lowStockCount: number;
  expiredCount: number;
  nearExpiryCount: number;
  weeklySales: number;
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}

function StatCard({ title, value, icon, color, subtitle }: StatCardProps) {
  return (
    <Card elevation={2}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" mt={1}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: 2,
              bgcolor: color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const data = await window.electronAPI.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard stats");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!stats) {
    return <Alert severity="info">No data available</Alert>;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Overview of your pharmacy operations
      </Typography>

      <Grid container spacing={3}>
        {/* Today's Sales */}
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Today's Sales"
            value={formatCurrency(stats.todaySales)}
            icon={<AttachMoney fontSize="large" />}
            color="#4caf50"
            subtitle={`${stats.todaySalesCount} transactions`}
          />
        </Grid>

        {/* Weekly Sales */}
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Weekly Sales"
            value={formatCurrency(stats.weeklySales)}
            icon={<TrendingUp fontSize="large" />}
            color="#2196f3"
          />
        </Grid>

        {/* Stock Value */}
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total Stock Value"
            value={formatCurrency(stats.totalStockValue)}
            icon={<Inventory fontSize="large" />}
            color="#9c27b0"
          />
        </Grid>

        {/* Low Stock Items */}
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Low Stock Items"
            value={stats.lowStockCount}
            icon={<Warning fontSize="large" />}
            color="#ff9800"
          />
        </Grid>

        {/* Near Expiry */}
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Near Expiry (90 days)"
            value={stats.nearExpiryCount}
            icon={<Schedule fontSize="large" />}
            color="#ff5722"
          />
        </Grid>

        {/* Expired */}
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Expired Medicines"
            value={stats.expiredCount}
            icon={<ErrorOutline fontSize="large" />}
            color="#f44336"
          />
        </Grid>
      </Grid>

      {/* Alerts Section */}
      {(stats.lowStockCount > 0 ||
        stats.expiredCount > 0 ||
        stats.nearExpiryCount > 0) && (
        <Box mt={4}>
          <Typography variant="h6" fontWeight="bold" mb={2}>
            Alerts
          </Typography>
          <Grid container spacing={2}>
            {stats.lowStockCount > 0 && (
              <Grid item xs={12}>
                <Alert severity="warning">
                  {stats.lowStockCount} item(s) are running low on stock. Please
                  reorder soon.
                </Alert>
              </Grid>
            )}
            {stats.nearExpiryCount > 0 && (
              <Grid item xs={12}>
                <Alert severity="info">
                  {stats.nearExpiryCount} medicine(s) will expire within 90
                  days.
                </Alert>
              </Grid>
            )}
            {stats.expiredCount > 0 && (
              <Grid item xs={12}>
                <Alert severity="error">
                  {stats.expiredCount} medicine(s) have expired. Please remove
                  from inventory.
                </Alert>
              </Grid>
            )}
          </Grid>
        </Box>
      )}
    </Box>
  );
}
