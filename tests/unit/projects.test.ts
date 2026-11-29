import { describe, expect, it } from 'vitest';
import { FILTERS, PROJECTS, matchesFilter } from '../../src/data/projects';

describe('projects data', () => {
  it('has the expected counts', () => {
    expect(PROJECTS).toHaveLength(38);
    expect(PROJECTS.filter((p) => p.featured)).toHaveLength(6);
    expect(PROJECTS.filter((p) => p.coauthor)).toHaveLength(3);
    expect(PROJECTS.filter((p) => p.course)).toHaveLength(23);
  });
  it('lists featured first', () => {
    expect(PROJECTS.slice(0, 6).every((p) => p.featured)).toBe(true);
  });
  it('repo-less projects are all coursework', () => {
    const r = PROJECTS.filter((p) => !p.repo);
    expect(r).toHaveLength(4);
    expect(r.every((p) => p.course)).toBe(true);
  });
  it('has unique ids', () => {
    expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(PROJECTS.length);
  });
  it('robotics filter matches exactly the six', () => {
    expect(PROJECTS.filter((p) => matchesFilter(p, 'robotics')).map((p) => p.title).sort()).toEqual(
      ['TurtleBot3 gesture control', 'Robotic arm FK / IK', 'A* robot navigation', '3D machine vision', 'ROS 2 & Gazebo', 'Sensor fusion'].sort(),
    );
  });
  it('filters: all, course, co', () => {
    expect(PROJECTS.filter((p) => matchesFilter(p, 'all'))).toHaveLength(38);
    expect(PROJECTS.filter((p) => matchesFilter(p, 'course'))).toHaveLength(23);
    expect(PROJECTS.filter((p) => matchesFilter(p, 'co'))).toHaveLength(3);
    expect(FILTERS.map((f) => f.key)).toEqual(['all', 'ai', 'rl', 'robotics', 'algo', 'data', 'tools', 'apps', 'course', 'co']);
  });
  it('play values and turtle visual', () => {
    const by = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
    expect(by['hex-ai-cpu'].play).toBe('hex');
    expect(by['simple-uno-game'].play).toBe('uno');
    expect(by['simple-uno-game'].desc).toBe('UNO against a bot, rebuilt for the web with real rules.');
    expect(by['hangman-networked'].play).toBe('hangman');
    expect(by['hangman-networked'].desc).toBe('Hangman against a built-in word list, rebuilt for the web.');
    expect(by['turtlebot3-gesture-detection'].visual).toBe('turtle');
    expect(by['turtlebot3-gesture-detection'].image).toBeUndefined();
  });
  it('has no banned strings', () => {
    expect(PROJECTS.some((p) => p.tags.includes('Pinned'))).toBe(false);
    const s = JSON.stringify(PROJECTS);
    for (const bad of ['Theoros', 'studio.', 'Every card', 'Pinned']) expect(s).not.toContain(bad);
  });
});
