import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button, TextField, Typography, CircularProgress, Box, Snackbar } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#4caf50',
    },
  },
});

const VoiceInputForm = () => {
  const { userId } = useParams();
  const [formData, setFormData] = useState({
    farmerName: '',
    cropType: '',
    cropYield: '',
    review: ''
  });

  const [currentField, setCurrentField] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const fields = [
    { name: 'farmerName', label: 'రైతు పేరు' },
    { name: 'cropType', label: 'పంట రకం' },
    { name: 'cropYield', label: 'పంట దిగుబడి' },
    { name: 'review', label: 'సమీక్ష' }
  ];

  useEffect(() => {
    startForm();
  }, []);

  const startForm = async () => {
    try {
      await speak('నమస్కారం! రైతు సమీక్ష ఫారమ్‌కు స్వాగతం. దయచేసి మీ సమాచారాన్ని అందించండి.');
      setCurrentField(fields[0].name);
      await speak(`దయచేసి ${fields[0].label} చెప్పండి.`);
    } catch (error) {
      console.error('Error starting form:', error);
      setError('ఫారమ్ ప్రారంభించడంలో లోపం. దయచేసి పేజీని రిఫ్రెష్ చేసి మళ్లీ ప్రయత్నించండి.');
    }
  };

  const speak = async (text) => {
    try {
      const response = await fetch('http://localhost:9000/speakTelugu', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to play speech');
      }
    } catch (error) {
      console.error('Error playing speech:', error);
      setError('స్పీచ్ ప్లే చేయడంలో లోపం. దయచేసి మళ్లీ ప్రయత్నించండి.');
    }
  };

  const handleVoiceInput = async () => {
    setIsListening(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:9000/voiceInputTelugu', {
        method: 'GET',
      });

      if (response.ok) {
        const data = await response.json();
        const transcript = data.transcript;
        setFormData((prevData) => ({
          ...prevData,
          [currentField]: transcript,
        }));
        
        const nextField = getNextField();
        if (nextField) {
          setCurrentField(nextField);
          await speak(`మీరు ${transcript} అని చెప్పారు. తరువాత, దయచేసి ${fields.find(f => f.name === nextField).label} చెప్పండి.`);
        } else {
          await speak('ధన్యవాదాలు! మీరు అన్ని వివరాలను పూర్తి చేసారు. ఫారమ్ సమర్పించడానికి సిద్ధంగా ఉంది.');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get voice input');
      }
    } catch (error) {
      console.error('Error getting voice input:', error);
      setError('వాయిస్ ఇన్‌పుట్ పొందడంలో లోపం. దయచేసి మళ్లీ ప్రయత్నించండి.');
    } finally {
      setIsListening(false);
    }
  };

  const getNextField = () => {
    const currentIndex = fields.findIndex(f => f.name === currentField);
    return currentIndex < fields.length - 1 ? fields[currentIndex + 1].name : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/dashboard/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...formData, farmerId: userId }),
      });

      if (response.ok) {
        setIsSubmitted(true);
        await speak('ధన్యవాదాలు! మీ అభిప్రాయం విజయవంతంగా సమర్పించబడింది.');
      } else {
        throw new Error('Failed to submit feedback');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setError('ఫారమ్ సమర్పించడంలో లోపం. దయచేసి మళ్లీ ప్రయత్నించండి.');
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <Box className="max-w-md mx-auto p-8 mt-[180px] bg-white rounded-lg shadow-lg transition-all duration-500 ease-in-out">
        {isSubmitted ? (
          <Box className="text-center">
            <Typography variant="h5" className="text-green-600 mb-4">
              విజయవంతంగా సమర్పించబడింది!
            </Typography>
            <Typography variant="body1" className="text-gray-700">
              మీ అభిప్రాయానికి ధన్యవాదాలు!
            </Typography>
          </Box>
        ) : (
          <>
            <Typography variant="h5" className="mb-6 text-center text-blue-600">
              రైతు సమీక్ష ఫారమ్
            </Typography>
            <form onSubmit={handleSubmit} className="space-y-6">
              {fields.map((field) => (
                <TextField
                  key={field.name}
                  label={field.label}
                  id={field.name}
                  value={formData[field.name]}
                  onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                  fullWidth
                  margin="normal"
                  className="mb-4"
                  multiline={field.name === 'review'}
                  rows={field.name === 'review' ? 4 : 1}
                />
              ))}
              <Box className="flex justify-between items-center">
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleVoiceInput}
                  disabled={isListening || isSubmitted}
                  className="w-1/2"
                  startIcon={isListening ? <CircularProgress size={20} /> : null}
                >
                  {isListening ? 'వింటున్నాము...' : 'మాట్లాడండి'}
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="secondary"
                  className="w-1/2 ml-4"
                  disabled={isSubmitted}
                >
                  సమర్పించండి
                </Button>
              </Box>
            </form>
          </>
        )}
        <Snackbar
          open={!!error}
          autoHideDuration={6000}
          onClose={() => setError(null)}
          message={error}
        />
      </Box>
    </ThemeProvider>
  );
};

export default VoiceInputForm;