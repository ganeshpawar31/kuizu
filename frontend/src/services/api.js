import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Admin APIs
export const adminLogin = (username, password) =>
  API.post('/admin/login', { username, password });

export const adminSignup = (username, password) =>
  API.post('/admin/signup', { username, password });

// Exam APIs
export const createExam = (examData) =>
  API.post('/exam/create', examData);

export const getExamByLink = (uniqueLink) =>
  API.get(`/exam/${uniqueLink}`);

export const getAllExams = () =>
  API.get('/exam/all');

// Question APIs
export const addQuestion = (questionData) =>
  API.post('/question/add', questionData);

// Student APIs
export const registerStudent = (studentData) =>
  API.post('/student/register', studentData);

// Result APIs
export const submitExam = (submissionData) =>
  API.post('/exam/submit', submissionData);

export const getResults = (examId) =>
  API.get(`/results/${examId}`);

export default API;
