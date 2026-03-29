const fs = require('fs');

function replaceFile(path, replacements) {
  let content = fs.readFileSync(path, 'utf8');
  for (const { searchValue, replaceValue } of replacements) {
    content = content.split(searchValue).join(replaceValue);
  }
  fs.writeFileSync(path, content, 'utf8');
}

// 1. subscription.routes.ts
replaceFile('f:/nizam/ielts/apps/api/src/modules/subscription/subscription.routes.ts', [
  {
    searchValue: 'import { rbacMiddleware } from "../../middleware/rbac.middleware";',
    replaceValue: 'import { rbacMiddleware } from "../../middleware/rbac.middleware";\nimport { PERMISSIONS } from "@dream-ielts/shared/constants/enums";'
  },
  {
    searchValue: 'rbacMiddleware(["SUPER_ADMIN", "ADMIN"])',
    replaceValue: 'rbacMiddleware([PERMISSIONS.ORG_BILLING])'
  }
]);

// 2. question.routes.ts
replaceFile('f:/nizam/ielts/apps/api/src/modules/exam/question.routes.ts', [
  {
    searchValue: 'import { rbacMiddleware } from "../../middleware/rbac.middleware";',
    replaceValue: 'import { rbacMiddleware } from "../../middleware/rbac.middleware";\nimport { PERMISSIONS } from "@dream-ielts/shared/constants/enums";'
  },
  {
    searchValue: 'rbacMiddleware(["ADMIN", "TEACHER"])',
    replaceValue: 'rbacMiddleware([PERMISSIONS.QUESTIONS_MANAGE])'
  },
  {
    searchValue: 'rbacMiddleware(["ADMIN"])',
    replaceValue: 'rbacMiddleware([PERMISSIONS.QUESTIONS_MANAGE])'
  }
]);

// 3. exam.routes.ts
replaceFile('f:/nizam/ielts/apps/api/src/modules/exam/exam.routes.ts', [
  {
    searchValue: 'import { rbacMiddleware } from "../../middleware/rbac.middleware";',
    replaceValue: 'import { rbacMiddleware } from "../../middleware/rbac.middleware";\nimport { PERMISSIONS } from "@dream-ielts/shared/constants/enums";'
  },
  {
    searchValue: 'rbacMiddleware(["ADMIN", "TEACHER"])',
    replaceValue: 'rbacMiddleware([PERMISSIONS.EXAMS_EDIT])' // Base edit replace
  },
  {
    searchValue: 'rbacMiddleware(["ADMIN", "TEACHER", "STUDENT"])',
    replaceValue: 'rbacMiddleware([PERMISSIONS.EXAMS_VIEW])'
  },
  {
    searchValue: 'rbacMiddleware(["ADMIN"])',
    replaceValue: 'rbacMiddleware([PERMISSIONS.EXAMS_DELETE])'
  }
]);

console.log("Replaces complete.");
