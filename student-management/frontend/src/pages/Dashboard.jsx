import { useQuery } from '@tanstack/react-query';
import api from '../lib/apiClient.js';
import { Card, CardContent, Typography, Grid, Box, Divider, Skeleton, Chip } from '@mui/material';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import ClassRoundedIcon from '@mui/icons-material/ClassRounded';
import WcRoundedIcon from '@mui/icons-material/WcRounded';
import { BarChart as MuiBarChart } from '@mui/x-charts/BarChart';
import { PieChart as MuiPieChart } from '@mui/x-charts/PieChart';
import { useSelector } from 'react-redux';

export default function Dashboard() {
    const { data, isLoading, isError } = useQuery({
        queryKey: ['analytics', 'summary'],
        queryFn: async () => (await api.get('/analytics/summary')).data,
    });

    const user = useSelector((s) => s.auth.user);

    const total = data?.total ?? 0;
    const classData = (data?.perClass || []).map((c) => ({ name: c.className, value: Number(c.count) }));
    const genderData = (data?.gender || []).map((g, idx) => ({ id: idx, label: g.gender, value: Number(g.count) }));

    return (
        <Box p={{ xs: 1.5, md: 3 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Dashboard</Typography>
                {user && (
                    <Chip label={`${user.name} • ${user.role}`} color="primary" variant="outlined" />
                )}
            </Box>

            {isError && (
                <Card sx={{ mb: 2, borderLeft: '4px solid #d32f2f' }}>
                    <CardContent>
                        <Typography color="error">Failed to load analytics. Please try again.</Typography>
                    </CardContent>
                </Card>
            )}

            <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Card sx={{
                        background: 'linear-gradient(135deg, #e3f2fd 0%, #ffffff 100%)',
                        borderRadius: 3,
                    }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">Total Students</Typography>
                                    {isLoading ? <Skeleton variant="text" width={80} height={40} /> : <Typography variant="h4" sx={{ fontWeight: 700 }}>{total}</Typography>}
                                </Box>
                                <PeopleAltRoundedIcon color="primary" fontSize="large" />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Card sx={{
                        background: 'linear-gradient(135deg, #f3e5f5 0%, #ffffff 100%)',
                        borderRadius: 3,
                    }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">Classes</Typography>
                                    {isLoading ? <Skeleton variant="text" width={80} height={40} /> : <Typography variant="h4" sx={{ fontWeight: 700 }}>{classData.length}</Typography>}
                                </Box>
                                <ClassRoundedIcon color="primary" fontSize="large" />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Card sx={{
                        background: 'linear-gradient(135deg, #e8f5e9 0%, #ffffff 100%)',
                        borderRadius: 3,
                    }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">Gender Categories</Typography>
                                    {isLoading ? <Skeleton variant="text" width={80} height={40} /> : <Typography variant="h4" sx={{ fontWeight: 700 }}>{genderData.length}</Typography>}
                                </Box>
                                <WcRoundedIcon color="primary" fontSize="large" />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Box mt={3} />
            <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: { xs: 340, md: 380 }, borderRadius: 3 }}>
                        <CardContent sx={{ height: '100%' }}>
                            <Typography variant="subtitle1" gutterBottom>Students per Class</Typography>
                            <Divider sx={{ mb: 1 }} />
                            {isLoading ? (
                                <Skeleton variant="rounded" height={260} />
                            ) : classData.length === 0 ? (
                                <Typography color="text.secondary">No class data yet.</Typography>
                            ) : (
                                <MuiBarChart
                                    height={260}
                                    series={[{ data: classData.map((d) => d.value), label: 'Students' }]}
                                    xAxis={[{ scaleType: 'band', data: classData.map((d) => d.name) }]}
                                    colors={[ '#1976d2' ]}
                                />
                            )}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: { xs: 340, md: 380 }, borderRadius: 3 }}>
                        <CardContent sx={{ height: '100%' }}>
                            <Typography variant="subtitle1" gutterBottom>Gender Ratio</Typography>
                            <Divider sx={{ mb: 1 }} />
                            {isLoading ? (
                                <Skeleton variant="rounded" height={260} />
                            ) : genderData.length === 0 ? (
                                <Typography color="text.secondary">No gender data yet.</Typography>
                            ) : (
                                <MuiPieChart
                                    height={260}
                                    series={[{ data: genderData, innerRadius: 40, arcLabel: (item) => `${item.label}` }]}
                                />
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}



