import { RoadmapData, RoadmapStage } from '../api/roadmapApi';

/**
 * Generate and download/print the complete Personalized Career Roadmap as a high-quality PDF.
 */
export function downloadRoadmapPDF(data: RoadmapData, userName?: string) {
  const studentName = userName || 'Student';
  const level = data.classLevel || data.context?.level || 'Active Student';
  const stream = data.stream || data.context?.stream || 'General';
  const exam = data.selectedExam || data.aiSuggestedExam || 'Career Target';
  const degree = data.selectedDegree || data.aiSuggestedDegree || 'Higher Education';
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to download and export your PDF roadmap.');
    return;
  }

  const stagesHtml = (data.roadmap || []).map((stage: RoadmapStage) => `
    <div class="stage-card">
      <div class="stage-header">
        <div>
          <span class="stage-badge">Stage ${stage.stage}</span>
          <h3 class="stage-title">${stage.title}</h3>
        </div>
        <span class="duration-badge">${stage.duration}</span>
      </div>
      <p class="stage-desc">${stage.description}</p>

      ${stage.keyActions?.length ? `
        <div class="section-block">
          <div class="section-label">🎯 Strategic Action Steps:</div>
          <ul class="action-list">
            ${stage.keyActions.map(a => `<li><span class="check-box">✓</span> ${a}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      ${stage.resources?.length ? `
        <div class="section-block">
          <div class="section-label">📚 Recommended Resources & Courses:</div>
          <ul class="resource-list">
            ${stage.resources.map(r => `<li>• ${r}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
    </div>
  `).join('');

  const jobsHtml = data.jobs?.length ? `
    <div class="horizons-card">
      <h4 class="horizons-title">💼 Career Opportunities & Job Roles</h4>
      <div class="tag-cloud">
        ${data.jobs.map(j => `<span class="tag-pill">${j}</span>`).join('')}
      </div>
    </div>
  ` : '';

  const pgHtml = data.pgOptions?.length ? `
    <div class="horizons-card">
      <h4 class="horizons-title">🎓 Postgraduate (PG) Pathways</h4>
      <div class="tag-cloud">
        ${data.pgOptions.map(p => `<span class="tag-pill">${p}</span>`).join('')}
      </div>
    </div>
  ` : '';

  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>U-THINK Career Roadmap - ${studentName}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm 15mm;
          }
          * { box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            padding: 24px;
            font-size: 13px;
            line-height: 1.5;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2.5px solid #2563eb;
            padding-bottom: 16px;
            margin-bottom: 20px;
          }
          .brand-title {
            font-size: 24px;
            font-weight: 900;
            color: #1e3a8a;
            margin: 0;
            letter-spacing: -0.5px;
          }
          .brand-subtitle {
            font-size: 11px;
            color: #64748b;
            font-weight: 600;
            margin: 3px 0 0 0;
            text-transform: uppercase;
            letter-spacing: 0.8px;
          }
          .student-meta {
            text-align: right;
          }
          .student-name {
            font-size: 16px;
            font-weight: 800;
            color: #0f172a;
          }
          .meta-date {
            font-size: 11px;
            color: #94a3b8;
            margin-top: 2px;
          }
          .info-banner {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 14px 18px;
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
            margin-bottom: 24px;
          }
          .info-item {
            font-size: 12px;
            color: #475569;
          }
          .info-item strong {
            color: #0f172a;
            font-weight: 700;
          }
          .stage-card {
            border: 1px solid #e2e8f0;
            border-radius: 14px;
            padding: 16px 18px;
            margin-bottom: 16px;
            background: #ffffff;
            page-break-inside: avoid;
            box-shadow: 0 1px 3px rgba(0,0,0,0.02);
          }
          .stage-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
          }
          .stage-badge {
            background: #eff6ff;
            color: #2563eb;
            font-size: 10px;
            font-weight: 800;
            text-transform: uppercase;
            padding: 2px 8px;
            border-radius: 6px;
            display: inline-block;
            margin-bottom: 4px;
          }
          .stage-title {
            font-size: 15px;
            font-weight: 800;
            color: #0f172a;
            margin: 0;
          }
          .duration-badge {
            background: #f1f5f9;
            color: #475569;
            font-size: 11px;
            font-weight: 700;
            padding: 4px 10px;
            border-radius: 8px;
          }
          .stage-desc {
            font-size: 12px;
            color: #475569;
            margin: 0 0 10px 0;
          }
          .section-block {
            margin-top: 10px;
            padding-top: 8px;
            border-top: 1px dashed #e2e8f0;
          }
          .section-label {
            font-size: 11px;
            font-weight: 800;
            color: #1e293b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 6px;
          }
          .action-list, .resource-list {
            list-style: none;
            padding: 0;
            margin: 0;
          }
          .action-list li, .resource-list li {
            font-size: 12px;
            color: #334155;
            margin-bottom: 4px;
            display: flex;
            align-items: flex-start;
            gap: 6px;
          }
          .check-box {
            color: #10b981;
            font-weight: bold;
          }
          .horizons-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 14px 16px;
            margin-top: 16px;
            page-break-inside: avoid;
          }
          .horizons-title {
            font-size: 13px;
            font-weight: 800;
            color: #0f172a;
            margin: 0 0 8px 0;
          }
          .tag-cloud {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
          }
          .tag-pill {
            background: #ffffff;
            border: 1px solid #cbd5e1;
            padding: 3px 10px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 600;
            color: #334155;
          }
          .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 11px;
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
            padding-top: 12px;
          }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="brand-title">U THINK</h1>
            <div class="brand-subtitle">Personalized AI Career Roadmap</div>
          </div>
          <div class="student-meta">
            <div class="student-name">${studentName}</div>
            <div class="meta-date">${dateStr}</div>
          </div>
        </div>

        <div class="info-banner">
          <div class="info-item"><strong>Current Level:</strong> ${level}</div>
          <div class="info-item"><strong>Stream / Branch:</strong> ${stream}</div>
          <div class="info-item"><strong>Target Exam:</strong> ${exam}</div>
          <div class="info-item"><strong>Target Degree:</strong> ${degree}</div>
        </div>

        <div>
          ${stagesHtml}
        </div>

        ${jobsHtml}
        ${pgHtml}

        <div class="footer">
          Generated via <strong>U-THINK</strong> (https://uthink.app) • Plan your future with AI Intelligence
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

/**
 * Backward compatible helper alias
 */
export const printRoadmapPDF = downloadRoadmapPDF;
