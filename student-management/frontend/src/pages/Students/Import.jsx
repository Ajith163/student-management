import { useState } from 'react';
import api from '../../lib/apiClient.js';
import { Button, Typography } from '@mui/material';

export default function ImportStudents() {
	const [file, setFile] = useState(null);
	const [result, setResult] = useState(null);

	const onImport = async () => {
		if (!file) return;
		const form = new FormData();
		form.append('file', file);
		const { data } = await api.post('/students/import/xlsx', form);
		setResult(data);
	};

	const downloadTemplate = async () => {
		const res = await api.get('/students/template/xlsx', { responseType: 'blob' });
		const url = window.URL.createObjectURL(new Blob([res.data]));
		const link = document.createElement('a');
		link.href = url;
		link.setAttribute('download', 'Import_Template.xlsx');
		document.body.appendChild(link);
		link.click();
		link.remove();
		window.URL.revokeObjectURL(url);
	};

	return (
		<div className="p-4 space-y-4">
			<Typography variant="h5">Import Students</Typography>
			<input type="file" accept=".xlsx" onChange={(e) => setFile(e.target.files?.[0] || null)} />
			<Button variant="outlined" onClick={downloadTemplate}>Download Template</Button>
			<Button variant="contained" onClick={onImport} disabled={!file}>Import</Button>
			{result && (
				<div className="text-sm">
					<p>Created: {result.created}</p>
					<p>Skipped: {result.skipped}</p>
					{result.details?.skipped?.length > 0 && (
						<div className="mt-2">
							<Typography variant="subtitle2">Skipped rows</Typography>
							<ul className="list-disc pl-6">
								{result.details.skipped.map((s, idx) => (
									<li key={idx}>
										<span className="font-mono">{JSON.stringify(s.row)}</span> — {s.reason}
									</li>
								))}
							</ul>
						</div>
					)}
				</div>
			)}
		</div>
	);
}


