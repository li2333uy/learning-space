export type Subject = { id: string; name: string; icon: string; color: string; description: string }
export const subjects: Subject[] = [
  { id: 'clang', name: 'C语言', icon: 'C', color: 'from-blue-500 to-cyan-400', description: '从语法基础到程序设计。' }, { id: 'cpp', name: 'C++', icon: '++', color: 'from-indigo-500 to-blue-400', description: '面向对象与现代 C++。' }, { id: 'python', name: 'Python', icon: 'Py', color: 'from-yellow-400 to-blue-500', description: '用 Python 探索编程世界。' }, { id: 'algo', name: '算法竞赛', icon: '⚡', color: 'from-orange-500 to-rose-500', description: '数据结构与算法训练。' }, { id: 'math', name: '数学', icon: '∑', color: 'from-violet-500 to-fuchsia-500', description: '建立扎实的数学思维。' }, { id: 'ee', name: '数电模电与STM32', icon: '⚙', color: 'from-emerald-500 to-teal-400', description: '连接电路、嵌入式与实践。' },
]
