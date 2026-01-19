import * as migration_20260118_071207 from './20260118_071207';

export const migrations = [
  {
    up: migration_20260118_071207.up,
    down: migration_20260118_071207.down,
    name: '20260118_071207'
  },
];
