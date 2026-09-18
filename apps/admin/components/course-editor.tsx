"use client";
import { useState } from "react";
import type { Lesson, QuizQuestion } from "@/lib/admin-contract";
import type { Row } from "@/lib/data";
export default function CourseEditor({ row }: { row?: Row }) {
  const [lessons, setLessons] = useState<Lesson[]>(
    Array.isArray(row?.lessons) ? row.lessons : [],
  );
  const [quiz, setQuiz] = useState<QuizQuestion[]>(
    Array.isArray(row?.quiz) ? row.quiz : [],
  );
  const changeLesson = (i: number, changes: Partial<Lesson>) =>
    setLessons((list) =>
      list.map((l, j) => (i === j ? { ...l, ...changes } : l)),
    );
  const changeQuestion = (i: number, changes: Partial<QuizQuestion>) =>
    setQuiz((list) => list.map((q, j) => (i === j ? { ...q, ...changes } : q)));
  return (
    <section className="course-authoring">
      <input type="hidden" name="lessons" value={JSON.stringify(lessons)} />
      <input type="hidden" name="quiz" value={JSON.stringify(quiz)} />
      <h3>Lessons</h3>
      <p className="footnote">
        Lessons appear in this order. Changing lesson order or quiz answers
        affects existing learners; consider creating a new course for
        substantial revisions.
      </p>
      {lessons.map((lesson, i) => (
        <fieldset key={lesson.id} className="authoring-item">
          <legend>Lesson {i + 1}</legend>
          <label>
            Lesson title
            <input
              required
              maxLength={200}
              value={lesson.title}
              onChange={(e) => changeLesson(i, { title: e.target.value })}
            />
          </label>
          <label>
            Lesson text
            <textarea
              required
              rows={5}
              maxLength={20000}
              value={lesson.body}
              onChange={(e) => changeLesson(i, { body: e.target.value })}
            />
          </label>
          <div className="row-actions">
            <button
              type="button"
              disabled={i === 0}
              onClick={() =>
                setLessons((list) => {
                  const next = [...list];
                  [next[i - 1], next[i]] = [next[i], next[i - 1]];
                  return next;
                })
              }
            >
              Move up
            </button>
            <button
              type="button"
              disabled={i === lessons.length - 1}
              onClick={() =>
                setLessons((list) => {
                  const next = [...list];
                  [next[i], next[i + 1]] = [next[i + 1], next[i]];
                  return next;
                })
              }
            >
              Move down
            </button>
            <button
              type="button"
              className="danger"
              onClick={() =>
                setLessons((list) => list.filter((_, j) => i !== j))
              }
            >
              Remove lesson {i + 1}
            </button>
          </div>
        </fieldset>
      ))}
      <button
        type="button"
        disabled={lessons.length >= 100}
        onClick={() =>
          setLessons((list) => [
            ...list,
            { id: crypto.randomUUID(), title: "", body: "" },
          ])
        }
      >
        + Add lesson
      </button>
      <h3>Quiz</h3>
      <p className="footnote">
        Choose one correct answer per question. Learners must answer every
        question correctly to complete the course.
      </p>
      {quiz.map((q, i) => (
        <fieldset key={i} className="authoring-item">
          <legend>Question {i + 1}</legend>
          <label>
            Question
            <input
              required
              maxLength={1000}
              value={q.question}
              onChange={(e) => changeQuestion(i, { question: e.target.value })}
            />
          </label>
          {q.options.map((option, j) => (
            <label key={j}>
              Answer {j + 1}
              <div className="quiz-option">
                <input
                  type="radio"
                  aria-label={`Question ${i + 1}: answer ${j + 1} is correct`}
                  name={`correct-${i}`}
                  checked={q.answerIndex === j}
                  onChange={() => changeQuestion(i, { answerIndex: j })}
                />
                <input
                  aria-label={`Question ${i + 1} answer ${j + 1}`}
                  required
                  maxLength={1000}
                  value={option}
                  onChange={(e) =>
                    changeQuestion(i, {
                      options: q.options.map((v, k) =>
                        j === k ? e.target.value : v,
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  aria-label={`Remove answer ${j + 1} from question ${i + 1}`}
                  disabled={q.options.length <= 2}
                  onClick={() =>
                    changeQuestion(i, {
                      options: q.options.filter((_, k) => j !== k),
                      answerIndex:
                        q.answerIndex === j
                          ? 0
                          : q.answerIndex > j
                            ? q.answerIndex - 1
                            : q.answerIndex,
                    })
                  }
                >
                  ×
                </button>
              </div>
            </label>
          ))}
          <div className="row-actions">
            <button
              type="button"
              disabled={q.options.length >= 10}
              onClick={() => changeQuestion(i, { options: [...q.options, ""] })}
            >
              + Add answer
            </button>
            <button
              type="button"
              className="danger"
              onClick={() => setQuiz((list) => list.filter((_, j) => i !== j))}
            >
              Remove question {i + 1}
            </button>
          </div>
        </fieldset>
      ))}
      <button
        type="button"
        disabled={quiz.length >= 100}
        onClick={() =>
          setQuiz((list) => [
            ...list,
            { question: "", options: ["", ""], answerIndex: 0 },
          ])
        }
      >
        + Add question
      </button>
    </section>
  );
}
