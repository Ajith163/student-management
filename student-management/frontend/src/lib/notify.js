import { useSnackbar } from 'notistack';

export function useNotify() {
	const { enqueueSnackbar } = useSnackbar();
	return (message, options) => enqueueSnackbar(message, { variant: 'default', ...options });
}

export default useNotify;







