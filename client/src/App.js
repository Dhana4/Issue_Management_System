import React from 'react';
import { DemoProvider } from './context/DemoContext';
import { RoleProvider } from './context/RoleContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Problem from './components/Problem';
import Solution from './components/Solution';
import Features from './components/Features';
import ReportIssue from './components/ReportIssue';
import Dashboard from './components/Dashboard';
import SubmittedIssues from './components/SubmittedIssues';
import Metrics from './components/Metrics';
import Architecture from './components/Architecture';
import Footer from './components/Footer';

export default function App() {
  return (
    <NotificationProvider>
    <RoleProvider>
    <DemoProvider>
      <Navbar />
      <Hero />
      <Problem />
      <Solution />
      <Features />
      <ReportIssue />
      <Dashboard />
      <SubmittedIssues />
      <Metrics />
      <Architecture />
      <Footer />
    </DemoProvider>
    </RoleProvider>
    </NotificationProvider>
  );
}
