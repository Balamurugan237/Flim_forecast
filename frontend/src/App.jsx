import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Container, Typography, Box, Grid, Paper, Slider, TextField,
    MenuItem, Button, CircularProgress, Divider, Chip, Fade
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Clapperboard, Star, Clock, Calendar, Film, Disc } from 'lucide-react';
import { motion } from 'framer-motion';

const darkTheme = createTheme({
    palette: {
        mode: 'dark',
        primary: { main: '#ff4d4d' },
        secondary: { main: '#f9cb28' },
        background: { default: '#0d0d0d', paper: '#1a1a1a' },
    },
    typography: {
        fontFamily: '"Outfit", sans-serif',
        h3: { fontWeight: 800 },
        h5: { fontWeight: 600 },
    },
});

function App() {
    const [loading, setLoading] = useState(true);
    const [metadata, setMetadata] = useState(null);
    const [predicting, setPredicting] = useState(false);
    const [result, setResult] = useState(null);

    const [formData, setFormData] = useState({
        theater_year: 2024,
        runtime_in_minutes: 120,
        tomatometer_rating: 75,
        tomatometer_count: 150,
        rating: '',
        status: '',
        genre: '',
        studio: ''
    });

    useEffect(() => {
        axios.get('/api/metadata')
            .then(res => {
                setMetadata(res.data);
                setFormData(prev => ({
                    ...prev,
                    rating: res.data.ratings[0],
                    status: res.data.statuses[0],
                    genre: res.data.genres[0],
                    studio: res.data.studios[0]
                }));
                setLoading(false);
            })
            .catch(err => console.error("Error fetching metadata:", err));
    }, []);

    const handlePredict = async () => {
        setPredicting(true);
        try {
            const res = await axios.post('/api/predict', formData);
            setResult(res.data);
        } catch (err) {
            console.error("Prediction error:", err);
        } finally {
            setPredicting(false);
        }
    };

    if (loading) return (
        <Box display="flex" justifyContent="center" alignItems="center" height="100vh" bgcolor="#0d0d0d">
            <CircularProgress color="primary" />
        </Box>
    );

    return (
        <ThemeProvider theme={darkTheme}>
            <Container maxWidth="lg" sx={{ py: 8 }}>
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                    <Box mb={6} textAlign="center">
                        <Typography variant="h3" className="gradient-text" gutterBottom>
                            Rotten Tomatoes Predictor
                        </Typography>
                        <Typography variant="h6" color="textSecondary">
                            AI-Powered Audience Sentiment Forecasting
                        </Typography>
                    </Box>
                </motion.div>

                <Grid container spacing={4}>
                    <Grid item xs={12} md={7}>
                        <Paper className="glass-card" sx={{ p: 4, height: '100%' }}>
                            <Typography variant="h5" mb={4} display="flex" alignItems="center" gap={2}>
                                <Clapperboard size={24} /> Movie Intelligence
                            </Typography>

                            <Grid container spacing={3}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth label="Release Year" type="number"
                                        value={formData.theater_year}
                                        onChange={(e) => setFormData({ ...formData, theater_year: parseInt(e.target.value) })}
                                        InputProps={{ startAdornment: <Calendar size={18} style={{ marginRight: 8 }} /> }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth label="Runtime (Min)" type="number"
                                        value={formData.runtime_in_minutes}
                                        onChange={(e) => setFormData({ ...formData, runtime_in_minutes: parseInt(e.target.value) })}
                                        InputProps={{ startAdornment: <Clock size={18} style={{ marginRight: 8 }} /> }}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography gutterBottom display="flex" alignItems="center" gap={1}>
                                        <Star size={18} color="#f9cb28" /> Tomatometer Rating: {formData.tomatometer_rating}%
                                    </Typography>
                                    <Slider
                                        value={formData.tomatometer_rating}
                                        onChange={(_, val) => setFormData({ ...formData, tomatometer_rating: val })}
                                        valueLabelDisplay="auto"
                                    />
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        select fullWidth label="Parental Rating"
                                        value={formData.rating}
                                        onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                                    >
                                        {metadata.ratings.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        select fullWidth label="Critics Status"
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        {metadata.statuses.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                                    </TextField>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        select fullWidth label="Primary Genre"
                                        value={formData.genre}
                                        onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                                    >
                                        {metadata.genres.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        select fullWidth label="Production Studio"
                                        value={formData.studio}
                                        onChange={(e) => setFormData({ ...formData, studio: e.target.value })}
                                    >
                                        {metadata.studios.slice(0, 100).map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                                    </TextField>
                                </Grid>
                            </Grid>

                            <Box mt={6}>
                                <Button
                                    fullWidth variant="contained" size="large"
                                    className="glow-button"
                                    onClick={handlePredict}
                                    disabled={predicting}
                                    sx={{ borderRadius: '12px', py: 2, fontWeight: 700, fontSize: '1.1rem' }}
                                >
                                    {predicting ? <CircularProgress size={24} color="inherit" /> : 'GENERATE PREDICTION'}
                                </Button>
                            </Box>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={5}>
                        <Paper className="glass-card" sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
                            {!result ? (
                                <Box py={8}>
                                    <Film size={80} style={{ opacity: 0.1, marginBottom: 24 }} />
                                    <Typography color="textSecondary">
                                        Adjust movie details and click predict to see the expected audience score.
                                    </Typography>
                                </Box>
                            ) : (
                                <Fade in={true}>
                                    <Box>
                                        <Typography variant="h6" color="textSecondary" gutterBottom>
                                            Predicted Audience Score
                                        </Typography>
                                        <Typography variant="h1" className="gradient-text" sx={{ fontWeight: 900, mb: 2 }}>
                                            {result.prediction.toFixed(1)}%
                                        </Typography>
                                        <Chip
                                            label={result.sentiment.toUpperCase()}
                                            color={result.prediction > 60 ? "success" : "warning"}
                                            sx={{ fontWeight: 700, mb: 4, borderRadius: '8px' }}
                                        />

                                        <Divider sx={{ my: 4, opacity: 0.1 }} />

                                        <Box textAlign="left">
                                            <Typography variant="subtitle1" gutterBottom display="flex" alignItems="center" gap={1}>
                                                <Disc size={18} /> AI Insight
                                            </Typography>
                                            <Typography color="textSecondary" variant="body2">
                                                Based on historical data from {formData.studio}, this {formData.genre} title
                                                is expected to resonate with fans at a {result.prediction.toFixed(0)}% satisfaction level.
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Fade>
                            )}
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </ThemeProvider>
    );
}

export default App;
