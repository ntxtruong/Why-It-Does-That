. ../tools/env.sh; node ../tools/stage/build.js && node ../tools/stage3d/build.js props85.js && mkdir -p shots && flock /tmp/wid-heavy.lock node ../tools/stage/sheet.js "$@"
