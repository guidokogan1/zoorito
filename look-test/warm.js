const LONGEST = 8000;

export function whenCompiled(renderer, longest = LONGEST) {
  const started = performance.now();
  return new Promise((done) => {
    const look = () => {
      const waiting = renderer.info.programs.some((program) => !program.isReady());
      if (waiting && performance.now() - started < longest) setTimeout(look, 16);
      else done();
    };
    look();
  });
}
