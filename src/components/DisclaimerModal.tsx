'use client'

import { useState, useEffect } from 'react'

export function DisclaimerModal() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const accepted = sessionStorage.getItem('disclaimer_accepted')
    if (!accepted) setOpen(true)
  }, [])

  function accept() {
    sessionStorage.setItem('disclaimer_accepted', '1')
    setOpen(false)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-floating">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-xl">
          ℹ️
        </div>
        <h2 className="mb-3 text-lg font-bold text-gray-900">Важная информация</h2>
        <div className="space-y-2 text-sm text-gray-600">
          <p>
            Этот сервис предназначен <strong>исключительно для информационных целей</strong> и не
            является медицинской консультацией.
          </p>
          <p>
            Приведённые данные о взаимодействии препаратов носят справочный характер и могут не
            охватывать все возможные случаи.
          </p>
          <p>
            <strong>
              Перед началом, изменением или отменой лечения всегда консультируйтесь с врачом или
              фармацевтом.
            </strong>
          </p>
        </div>
        <button
          onClick={accept}
          className="mt-6 w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.97] transition-[transform,background-color] duration-150"
        >
          Понимаю, продолжить
        </button>
      </div>
    </div>
  )
}
