import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/apiClient.js';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { TextField, Button, Stack, MenuItem, Avatar } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { fileUrl } from '../../lib/url.js';

export default function StudentsList() {
  const user = useSelector((s) => s.auth.user);
  const [q, setQ] = useState('');
  const [className, setClassName] = useState('');
  const [applied, setApplied] = useState({ q: '', className: '' });
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['students', { q: applied.q, className: applied.className, page, pageSize }],
    queryFn: async () => {
      const params = new URLSearchParams({
        q: applied.q,
        className: applied.className,
        page: String(page + 1),
        limit: String(pageSize),
      });
      return (await api.get(`/students?${params.toString()}`)).data;
    },
    keepPreviousData: true,
  });

  const { data: summary } = useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: async () => (await api.get('/analytics/summary')).data,
  });

  const navigate = useNavigate();

  const baseColumns = useMemo(
    () => [
      {
        field: 'photoUrl',
        headerName: '',
        width: 56,
        sortable: false,
        disableColumnMenu: true,
        align: 'center',
        headerAlign: 'center',
        renderCell: (params) => (
          <Avatar src={fileUrl(params.value)} sx={{ width: 32, height: 32, margin: 'auto', mt: 2 }} />
        ),
      },
      { field: 'rollNumber', headerName: 'Roll No', flex: 1, align: 'center', headerAlign: 'center' },
      { field: 'firstName', headerName: 'First Name', flex: 1, align: 'center', headerAlign: 'center' },
      { field: 'lastName', headerName: 'Last Name', flex: 1, align: 'center', headerAlign: 'center' },
      { field: 'className', headerName: 'Class', flex: 1, align: 'center', headerAlign: 'center' },
      { field: 'gender', headerName: 'Gender', width: 120, align: 'center', headerAlign: 'center' },
    ],
    [],
  );

  const adminActionsColumn = useMemo(
    () => ({
      field: 'actions',
      headerName: 'Actions',
      width: 180,
      sortable: false,
      disableColumnMenu: true,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <Stack direction="row" spacing={1} justifyContent="center" width="100%">
          <Button size="small" onClick={() => navigate(`/students/${params.row.id}`)}>Edit</Button>
          <Button size="small" color="error" onClick={async () => {
            if (!confirm('Delete this student?')) return;
            await api.delete(`/students/${params.row.id}`);
            refetch();
          }}>Delete</Button>
        </Stack>
      ),
    }),
    [navigate, refetch],
  );

  const columns = useMemo(() => {
    return user?.role === 'admin' ? [...baseColumns, adminActionsColumn] : baseColumns;
  }, [user?.role, baseColumns, adminActionsColumn]);

  return (
    <div style={{ padding: 16, display: 'flex', justifyContent: 'center', flexDirection: 'column', alignItems: 'center' }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" mb={2}>
        <TextField label="Search" value={q} onChange={(e) => setQ(e.target.value)} size="small" />
        <TextField select label="Class" value={className} onChange={(e) => setClassName(e.target.value)} size="small" sx={{ minWidth: 160 }}>
          <MenuItem value="">All</MenuItem>
          {summary?.perClass?.map((c) => (
            <MenuItem key={c.className} value={c.className}>{c.className}</MenuItem>
          ))}
        </TextField>
        <Button variant="contained" onClick={() => { setApplied({ q, className }); setPage(0); }}>Apply</Button>
        <Button variant="outlined" onClick={async () => {
          const res = await api.get('/students/export/xlsx', { responseType: 'blob' });
          const url = window.URL.createObjectURL(new Blob([res.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', 'students.xlsx');
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(url);
        }}>Export</Button>
        {user?.role === 'admin' && (
          <>
            <Button component={Link} to="/students/new" variant="outlined">Add Student</Button>
            <Button component={Link} to="/students/import" variant="outlined">Import</Button>
          </>
        )}
      </Stack>
      <div style={{ height: '70vh', width: '100%', maxWidth: 1200 }}>
        <DataGrid
          rows={data?.data || []}
          columns={columns}
          loading={isLoading}
          slots={{ toolbar: GridToolbar }}
          getRowId={(row) => row.id}
          pagination
          page={page}
          pageSizeOptions={[5, 10, 20, 50, 100]}
          pageSize={pageSize}
          rowCount={data?.total || 0}
          paginationMode="server"
          onPaginationModelChange={({ page: p, pageSize: ps }) => {
            setPage(p);
            setPageSize(ps);
          }}
          sx={{
            '& .MuiDataGrid-cell, & .MuiDataGrid-columnHeader': {
              justifyContent: 'center',
              textAlign: 'center',
            },
          }}
        />
      </div>
    </div>
  );
}


