import {useState, useEffect} from "react";
import {useNavigate} from 'react-router-dom'
export function HomePage(){
  const [hours, setHours] = useState(new Date().getHours());
  const [minutes, setMinutes] = useState(new Date().getMinutes());
  const [seconds, setSeconds] = useState(new Date().getSeconds());
  const navigate = useNavigate()
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();

      setHours(now.getHours());
      setMinutes(now.getMinutes());
      setSeconds(now.getSeconds());
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  async function  addTask(){
    navigate('/p/AddTak')
   }
  const tasks = [
    { id: 1, title: 'Task 1', completed: true, description: 'This is the first task' },
    { id: 2, title: 'Task 2', completed: true, description: 'This is the second task' },
    { id: 3, title: 'Task 3', completed: false, description: 'This is the third task' },
  ];
  return (
    <>
      <div className="home-container">
        <div className="list-container">
          <div className="list-container-header">
            <h1>Todays Task</h1>
            <button className="add-task" onClick={addTask}>Add Task</button>
          </div>

          <div className="list-content">
            <ul className="task-list">
              {tasks.map(task => (
                <li key={task.id} className="task"> <input type="checkbox" checked={task.completed} />  {task.title} <br /> - {task.description}</li>
                
              ))}
            </ul>
          </div>          
        </div>
        <div className="day-counter">
          <div className="time">
            <h2 id='time'><span>{hours.toString().padStart(2, '0')}</span>: <span>{minutes.toString().padStart(2, '0')}</span>:<span>{seconds.toString().padStart(2, '0')}</span></h2>
          </div>
        </div>
      </div>
    </> 
  )
}