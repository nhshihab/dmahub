import { PlatformSection, MetricDefinition } from './types';

// Helper to create metrics easily
const createMetric = (
  id: string,
  acronym: string,
  fullName: string,
  description: string,
  formula: string,
  inputs: any[],
  calcFn: (v: any) => number | null,
  fmt: 'currency' | 'percent' | 'number' | 'decimal',
  color: string
): MetricDefinition => {
  return {
    id,
    acronym,
    fullName,
    description,
    formula,
    inputs,
    calculate: calcFn,
    color,
    formatResult: (val) => {
      if (fmt === 'currency') return `$${val.toFixed(2)}`;
      if (fmt === 'percent') return `${val.toFixed(2)}%`;
      if (fmt === 'decimal') return val.toFixed(2);
      return val.toString();
    }
  };
};

export const PLATFORMS: PlatformSection[] = [
  {
    id: 'general',
    label: 'General / Essentials',
    description: 'Fundamental metrics applicable across most digital marketing channels.',
    color: 'slate',
    metrics: [
      createMetric(
        'cpm', 'CPM', 'Cost Per Mille',
        'Cost per 1,000 impressions. Measures the cost efficiency of brand awareness campaigns.',
        '(Cost / Impressions) × 1000',
        [
          { id: 'cost', label: 'Spend', type: 'currency' },
          { id: 'impressions', label: 'Impressions', type: 'number' }
        ],
        (v) => (v.cost / v.impressions) * 1000, 'currency', 'blue'
      ),
      createMetric(
        'ctr', 'CTR', 'Click-Through Rate',
        'Percentage of impressions that resulted in a click. Indicates ad relevance.',
        '(Clicks / Impressions) × 100',
        [
          { id: 'clicks', label: 'Clicks', type: 'number' },
          { id: 'impressions', label: 'Impressions', type: 'number' }
        ],
        (v) => (v.clicks / v.impressions) * 100, 'percent', 'indigo'
      ),
      createMetric(
        'cpc', 'CPC', 'Cost Per Click',
        'The actual price paid for each click in a PPC campaign.',
        'Cost / Clicks',
        [
          { id: 'cost', label: 'Spend', type: 'currency' },
          { id: 'clicks', label: 'Clicks', type: 'number' }
        ],
        (v) => v.cost / v.clicks, 'currency', 'green'
      ),
      createMetric(
        'cpa', 'CPA', 'Cost Per Acquisition',
        'Cost to acquire one paying customer or conversion.',
        'Cost / Conversions',
        [
          { id: 'cost', label: 'Spend', type: 'currency' },
          { id: 'conversions', label: 'Conversions', type: 'number' }
        ],
        (v) => v.cost / v.conversions, 'currency', 'rose'
      ),
      createMetric(
        'roas', 'ROAS', 'Return On Ad Spend',
        'Revenue generated for every dollar spent on advertising.',
        'Revenue / Cost',
        [
          { id: 'revenue', label: 'Revenue', type: 'currency' },
          { id: 'cost', label: 'Spend', type: 'currency' }
        ],
        (v) => v.revenue / v.cost, 'decimal', 'amber'
      ),
      createMetric(
        'roi', 'ROI', 'Return On Investment',
        'Net profit relative to the investment cost.',
        '((Revenue - Cost) / Cost) × 100',
        [
          { id: 'revenue', label: 'Revenue', type: 'currency' },
          { id: 'cost', label: 'Cost', type: 'currency' }
        ],
        (v) => ((v.revenue - v.cost) / v.cost) * 100, 'percent', 'emerald'
      ),
    ]
  },
  {
    id: 'meta',
    label: 'Meta Ads (FB/IG)',
    description: 'Metrics specific to Facebook and Instagram advertising campaigns.',
    color: 'blue',
    metrics: [
      createMetric(
        'freq', 'Freq', 'Frequency',
        'The average number of times each person saw your ad.',
        'Impressions / Reach',
        [
          { id: 'impressions', label: 'Impressions', type: 'number' },
          { id: 'reach', label: 'Reach', type: 'number' }
        ],
        (v) => v.impressions / v.reach, 'decimal', 'blue'
      ),
      createMetric(
        'outbound_ctr', 'Outbound CTR', 'Outbound Click-Through Rate',
        'Percentage of times people saw your ad and clicked a link that took them off Facebook/Instagram.',
        '(Outbound Clicks / Impressions) × 100',
        [
          { id: 'clicks', label: 'Outbound Clicks', type: 'number' },
          { id: 'impressions', label: 'Impressions', type: 'number' }
        ],
        (v) => (v.clicks / v.impressions) * 100, 'percent', 'blue'
      ),
      createMetric(
        'thumb_stop', 'Hook Rate', 'Thumb Stop Rate',
        'Percentage of 3-second video plays out of total impressions. Measures creative hook effectiveness.',
        '(3-Sec Plays / Impressions) × 100',
        [
          { id: 'plays', label: '3-Sec Video Plays', type: 'number' },
          { id: 'impressions', label: 'Impressions', type: 'number' }
        ],
        (v) => (v.plays / v.impressions) * 100, 'percent', 'blue'
      )
    ]
  },
  {
    id: 'google',
    label: 'Google Ads',
    description: 'Key performance indicators for Search, Display, and Shopping campaigns.',
    color: 'teal',
    metrics: [
      createMetric(
        'imp_share', 'IS', 'Impression Share',
        'The percentage of impressions your ads receive compared to the total number they could have received.',
        '(Impressions / Total Eligible Impressions) × 100',
        [
          { id: 'impressions', label: 'Your Impressions', type: 'number' },
          { id: 'total_eligible', label: 'Total Eligible', type: 'number' }
        ],
        (v) => (v.impressions / v.total_eligible) * 100, 'percent', 'teal'
      ),
      createMetric(
        'cvr', 'CVR', 'Conversion Rate',
        'The frequency with which a click on your ad results in a conversion.',
        '(Conversions / Clicks) × 100',
        [
          { id: 'conversions', label: 'Conversions', type: 'number' },
          { id: 'clicks', label: 'Clicks', type: 'number' }
        ],
        (v) => (v.conversions / v.clicks) * 100, 'percent', 'teal'
      ),
       createMetric(
        'abs_top_is', 'Abs Top IS', 'Absolute Top Impression Share',
        'Percent of your ad impressions that are shown as the very first ad above the organic search results.',
        '(Abs. Top Impressions / Total Impressions) × 100',
        [
          { id: 'abs_impressions', label: 'Abs. Top Impr.', type: 'number' },
          { id: 'total_impressions', label: 'Total Impr.', type: 'number' }
        ],
        (v) => (v.abs_impressions / v.total_impressions) * 100, 'percent', 'teal'
      )
    ]
  },
  {
    id: 'youtube',
    label: 'YouTube Studio',
    description: 'Video performance metrics for organic content and paid ads.',
    color: 'red',
    metrics: [
      createMetric(
        'cpv', 'CPV', 'Cost Per View',
        'The amount you pay when a viewer watches 30 seconds of your video (or the duration if it\'s shorter) or interacts with your video.',
        'Cost / Views',
        [
          { id: 'cost', label: 'Total Cost', type: 'currency' },
          { id: 'views', label: 'Total Views', type: 'number' }
        ],
        (v) => v.cost / v.views, 'currency', 'red'
      ),
      createMetric(
        'view_rate', 'VR', 'View Rate',
        'The percentage of people who watched your video after seeing the thumbnail/ad impression.',
        '(Views / Impressions) × 100',
        [
          { id: 'views', label: 'Views', type: 'number' },
          { id: 'impressions', label: 'Impressions', type: 'number' }
        ],
        (v) => (v.views / v.impressions) * 100, 'percent', 'red'
      ),
      createMetric(
        'vtr', 'VTR', 'View-Through Rate',
        'Similar to CTR but for video completion or view benchmarks.',
        '(Completed Views / Impressions) × 100',
        [
          { id: 'completes', label: 'Completed Views', type: 'number' },
          { id: 'impressions', label: 'Impressions', type: 'number' }
        ],
        (v) => (v.completes / v.impressions) * 100, 'percent', 'red'
      )
    ]
  },
  {
    id: 'email',
    label: 'Email Marketing',
    description: 'Metrics to track newsletter and automated email campaign performance.',
    color: 'violet',
    metrics: [
      createMetric(
        'open_rate', 'OR', 'Open Rate',
        'Percentage of recipients who opened your email.',
        '(Opens / (Sent - Bounced)) × 100',
        [
          { id: 'opens', label: 'Total Opens', type: 'number' },
          { id: 'sent', label: 'Emails Sent', type: 'number' },
          { id: 'bounced', label: 'Bounced', type: 'number' }
        ],
        (v) => (v.opens / (v.sent - v.bounced)) * 100, 'percent', 'violet'
      ),
      createMetric(
        'ctor', 'CTOR', 'Click-to-Open Rate',
        'Measure of the effectiveness of the content for those who opened the email.',
        '(Clicks / Opens) × 100',
        [
          { id: 'clicks', label: 'Total Clicks', type: 'number' },
          { id: 'opens', label: 'Total Opens', type: 'number' }
        ],
        (v) => (v.clicks / v.opens) * 100, 'percent', 'violet'
      )
    ]
  },
  {
    id: 'saas',
    label: 'SaaS / Business',
    description: 'High-level business metrics for subscription models and startups.',
    color: 'orange',
    metrics: [
      createMetric(
        'cac', 'CAC', 'Customer Acquisition Cost',
        'Total cost of sales and marketing efforts needed to acquire a new customer.',
        'Total Sales & Marketing Cost / New Customers',
        [
          { id: 'cost', label: 'Sales & Mktg Cost', type: 'currency' },
          { id: 'customers', label: 'New Customers', type: 'number' }
        ],
        (v) => v.cost / v.customers, 'currency', 'orange'
      ),
      createMetric(
        'ltv', 'LTV', 'Lifetime Value',
        'Predicted net profit attributed to the entire future relationship with a customer.',
        'ARPU × Customer Lifetime',
        [
          { id: 'arpu', label: 'Avg Revenue/User', type: 'currency' },
          { id: 'lifetime', label: 'Lifetime (Months)', type: 'number' }
        ],
        (v) => v.arpu * v.lifetime, 'currency', 'orange'
      ),
      createMetric(
        'churn', 'CR', 'Churn Rate',
        'Percentage of customers who stop using your service during a given time period.',
        '(Lost Customers / Total Customers) × 100',
        [
          { id: 'lost', label: 'Lost Customers', type: 'number' },
          { id: 'total', label: 'Total Customers', type: 'number' }
        ],
        (v) => (v.lost / v.total) * 100, 'percent', 'orange'
      )
    ]
  }
];
