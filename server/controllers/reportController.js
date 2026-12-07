let mockReports = [
  { id: 'REP-01', title: 'Monthly Social Velocity Audit', date: '2026-08-31', size: '2.4 MB', status: 'Ready' },
  { id: 'REP-02', title: 'NLP Sentiment Classification Accuracy', date: '2026-08-15', size: '1.8 MB', status: 'Ready' },
  { id: 'REP-03', title: 'MongoDB Ingestion & Cluster Health', date: '2026-08-01', size: '1.2 MB', status: 'Ready' }
];

export const getReports = async (req, res, next) => {
  try {
    res.json(mockReports);
  } catch (error) {
    next(error);
  }
};

export const generateReport = async (req, res, next) => {
  try {
    const { title = 'Custom Executive Trend Audit' } = req.body;
    const newRep = {
      id: `REP-${Math.floor(10 + Math.random() * 90)}`,
      title,
      date: new Date().toISOString().slice(0, 10),
      size: '1.9 MB',
      status: 'Ready'
    };
    mockReports.unshift(newRep);
    res.status(201).json({ success: true, report: newRep, message: 'New analytics report generated!' });
  } catch (error) {
    next(error);
  }
};
