import { Navigate, type RouteObject } from 'react-router'
import type { Block } from '../../lessons/curriculum'
import { GuideLayout } from '../GuideLayout/GuideLayout'
import { LessonPage } from '../LessonPage/LessonPage'
import { NotFoundPage } from '../NotFoundPage/NotFoundPage'

export function createRoutes(curriculum: Block[]): RouteObject[] {
  const lessons = curriculum.flatMap(({ lessons }) => lessons)
  const [first] = lessons

  return [
    {
      element: <GuideLayout curriculum={curriculum} />,
      children: [
        // A redirect in a loader would replace the lesson the person came from in the history.
        { index: true, element: first && <Navigate to={first.path} replace /> },
        ...lessons.map(({ id, path, title, Content }) => ({
          path,
          handle: id,
          element: <LessonPage title={title} Content={Content} />
        })),
        { path: '*', element: <NotFoundPage /> }
      ]
    }
  ]
}
