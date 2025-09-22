import  { useState, useMemo, useEffect, useCallback } from 'react';
import { useBackend } from '../context/backendContext';

type Employee = {
  empId: string;
  firstName: string;
  lastName: string;
  department: string;
  designation: string;
  escalateId: string;  // Changed from checkerId
};

const departments = [
  'All Departments', 'IT', 'Credit', 'Sales', 'Collections', 'Legal Department/ Fraud control unit'
];

const designations = [
  'All Designations', 'Technical Manager', 'Credit officer', 'Compliance Officer',
  'Operations manager', 'Legal Counsel', 'Relationship Manager',
  'National Credit Head', 'Collections Officer'
];

const EditEscalateId = () => {
  const { getAllEmployees, updateCheckerEscalateByEmployeeID } = useBackend();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filters, setFilters] = useState({
    empId: '', firstName: '', lastName: '',
    department: 'All Departments', designation: 'All Designations'
  });
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [tempEscalate, setTempEscalate] = useState('');

  const fetchEmployees = useCallback(async () => {
    const data = await getAllEmployees();
    if (data) {
      const formatted: Employee[] = data.map(emp => ({
        empId: emp.EmployeeID,
        firstName: emp.FirstName,
        lastName: emp.LastName,
        department: emp.Department,
        designation: emp.Designation,
        escalateId: emp.EscalateId || '',  // Changed here
      }));
      setEmployees(formatted);
    }
  }, [getAllEmployees]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const escalateOptions = useMemo(() => {
    return [...employees]
      .sort((a, b) => a.firstName.localeCompare(b.firstName))
      .map(e => ({
        value: e.empId,
        label: `${e.firstName} ${e.lastName} (${e.empId})`,
      }));
  }, [employees]);

  const handleSave = async (index: number) => {
    const updated = [...employees];
    const employee = updated[index];

    // Optimistically update local state
    employee.escalateId = tempEscalate;
    setEmployees(updated);
    setEditIndex(null);

    // Call the backend to persist the change
    const success = await updateCheckerEscalateByEmployeeID(employee.empId, {
      EscalateId: tempEscalate,  // Update EscalateId
    });

    if (!success) {
      alert('Failed to update escalateId. Please try again.');
      fetchEmployees();
    }
  };

  const filteredEmployees = employees.filter(emp =>
    emp.empId.toLowerCase().includes(filters.empId.toLowerCase()) &&
    emp.firstName.toLowerCase().includes(filters.firstName.toLowerCase()) &&
    emp.lastName.toLowerCase().includes(filters.lastName.toLowerCase()) &&
    (filters.department === 'All Departments' || emp.department === filters.department) &&
    (filters.designation === 'All Designations' || emp.designation === filters.designation)
  );

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-700">HRMS Employee Management</h2>
        <span className="text-sm text-gray-500">Total Employees: {filteredEmployees.length}</span>
      </div>

      <div className="grid grid-cols-5 gap-3 mb-4">
        <input type="text" placeholder="Search ID..." value={filters.empId}
          onChange={e => setFilters({ ...filters, empId: e.target.value })}
          className="border border-gray-300 p-2 rounded text-sm" />
        <input type="text" placeholder="Search first name..." value={filters.firstName}
          onChange={e => setFilters({ ...filters, firstName: e.target.value })}
          className="border border-gray-300 p-2 rounded text-sm" />
        <input type="text" placeholder="Search last name..." value={filters.lastName}
          onChange={e => setFilters({ ...filters, lastName: e.target.value })}
          className="border border-gray-300 p-2 rounded text-sm" />
        <select value={filters.department}
          onChange={e => setFilters({ ...filters, department: e.target.value })}
          className="border border-gray-300 p-2 rounded text-sm">
          {departments.map(dep => <option key={dep}>{dep}</option>)}
        </select>
        <select value={filters.designation}
          onChange={e => setFilters({ ...filters, designation: e.target.value })}
          className="border border-gray-300 p-2 rounded text-sm">
          {designations.map(des => <option key={des}>{des}</option>)}
        </select>
      </div>

      <div className="overflow-y-auto border border-gray-200 rounded-lg max-h-[420px]">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-100 text-gray-600 text-sm sticky top-0 z-10">
            <tr>
              <th className="p-3 text-left">EMP ID</th>
              <th className="p-3 text-left">FIRST NAME</th>
              <th className="p-3 text-left">LAST NAME</th>
              <th className="p-3 text-left">DEPARTMENT</th>
              <th className="p-3 text-left">DESIGNATION</th>
              <th className="p-3 text-left">ESCALATE ID</th> {/* changed label */}
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.map((emp, index) => {
              const escalateEmp = employees.find(e => e.empId === emp.escalateId);

              return (
                <tr key={emp.empId} className="border-t text-sm text-gray-700 hover:bg-gray-50">
                  <td className="p-3">{emp.empId}</td>
                  <td className="p-3">{emp.firstName}</td>
                  <td className="p-3">{emp.lastName}</td>
                  <td className="p-3">{emp.department}</td>
                  <td className="p-3">{emp.designation}</td>
                  <td className="p-3">
                    {editIndex === index ? (
                      <div className="flex items-center gap-2">
                        <select value={tempEscalate}
                          onChange={e => setTempEscalate(e.target.value)}
                          className="border border-gray-300 p-1 rounded text-sm">
                          {escalateOptions.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                        <button onClick={() => handleSave(index)}
                          className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">Save</button>
                        <button onClick={() => setEditIndex(null)}
                          className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">Cancel</button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span>
                          {escalateEmp ? `${escalateEmp.firstName} ${escalateEmp.lastName} (${escalateEmp.empId})` : ''}
                        </span>
                        <button onClick={() => {
                          setEditIndex(index);
                          setTempEscalate(emp.escalateId);
                        }} className="ml-2 text-blue-600 text-xs">Edit</button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EditEscalateId;
