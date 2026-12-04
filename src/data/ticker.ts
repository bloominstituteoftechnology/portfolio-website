export type TickerEntry = [chip: string, phrase: string];

export const TICKER: { tech: TickerEntry[]; business: TickerEntry[] } = {
  tech: [
    ['AI', 'Spiking neural networks.'],
    ['ROBOTICS', 'Gesture-driven robots.'],
    ['AI', 'Deep reinforcement learning.'],
    ['AI', 'AI agents that open pull requests.'],
    ['TECH', 'Autonomous systems.'],
    ['AI', 'Multi-agent finance systems.'],
    ['AI', 'Embedded AI.'],
  ],
  business: [
    ['BUSINESS', 'An EIT Digital–backed startup.'],
    ['BUSINESS', 'A team across three countries.'],
    ['IMPACT', '$2,500 for the Boys & Girls Club.'],
    ['BUSINESS', '28DIGITAL / EIT Digital VIP.'],
    ['IMPACT', 'Grant-making with real money.'],
    ['BUSINESS', 'Something new, in validation.'],
  ],
};
