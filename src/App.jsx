import { Modal, Table, Form, Select, Checkbox } from "antd";
import { useState } from "react";
import { CiSearch } from "react-icons/ci";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa6";
import { handleValidation } from "./utils/validateField";
import Loader from "./Components/Loader";

const StatusObject = {
  eligible: { text: "Eligible", class: "text-green-500 bg-green-100/50" },
  notEligible: { text: "Not Eligible", class: "text-red-500 bg-red-100/50" },
};

function App() {
  const studentsFromLocal = localStorage.getItem("students");
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [isAddModalOpen, setAddModal] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [studentForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [totalItems, setTotalItems] = useState(() =>
    studentsFromLocal ? JSON.parse(studentsFromLocal)?.length : 0,
  );
  const [selectedSemester, setSelectedSemester] = useState("");
  const [students, setStudents] = useState(() =>
    studentsFromLocal ? JSON.parse(studentsFromLocal) : [],
  );
  const [filteredStudents, setFilteredStudents] = useState(() =>
    studentsFromLocal ? JSON.parse(studentsFromLocal) : [],
  );
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const onSelectChange = (newSelectedRowKeys, selectedRows) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(selectedRows);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

  const steps = {
    0: {
      title: "Basic Info",
      render: (
        <div className="flex items-center justify-between flex-wrap">
          <Form.Item
            label={"Name"}
            name="name"
            rules={[{ required: true, message: "Name is required!" }]}
          >
            <input
              type="text"
              placeholder="Enter Name"
              className="inputClass"
            />
          </Form.Item>
          <Form.Item
            label={"Email"}
            name="email"
            rules={[
              { required: true, message: "Email is required!" },
              { type: "email", message: "Enter a valid email!" },
            ]}
          >
            <input
              type="email"
              placeholder="Enter Email"
              className="inputClass"
            />
          </Form.Item>
          <Form.Item
            label={"Phone Number"}
            name="phone"
            rules={[
              {
                required: true,
                message: "Phone Number is required!",
              },
              {
                pattern: /^\d{10}$/,
                message: "Enter a valid 10-digit phone number!",
              },
            ]}
          >
            <input
              type="text"
              placeholder="Enter Phone Number"
              className="inputClass"
            />
          </Form.Item>
        </div>
      ),
    },
    1: {
      title: "Academic Info",
      render: (
        <div className="flex items-center justify-between flex-wrap">
          <Form.Item
            label={"Enrollment Number"}
            name="rollNo"
            rules={[
              {
                required: true,
                message: "Enrollment Number is required!",
              },
            ]}
          >
            <input
              type="text"
              placeholder="Enter Enrollment Number"
              className="inputClass"
            />
          </Form.Item>
          <Form.Item
            label={"Course"}
            name="course"
            rules={[
              {
                required: true,
                message: "Select a course!",
              },
            ]}
          >
            <Select
              placeholder="Select your Course"
              className="!px-3 !py-2 !rounded-lg !border hover:!border-blue-400 border-neutral-400 focus-within:!border-blue-400 !min-w-[220px]"
              options={[
                {
                  label: "Computer Science",
                  value: "Computer Science",
                },
                {
                  label: "Civil",
                  value: "Civil",
                },
                {
                  label: "Mechanics",
                  value: "Mechanics",
                },
              ]}
            />
          </Form.Item>
          <Form.Item
            label={"Semester"}
            name="semester"
            rules={[
              {
                required: true,
                message: "Select your semester!",
              },
            ]}
          >
            <Select
              placeholder="Select your Semester"
              className="!px-3 !py-2 !rounded-lg !border hover:!border-blue-400 border-neutral-400 focus-within:!border-blue-400 !min-w-[220px]"
              options={Array(8)
                .fill(0)
                .map((_, indx) => ({
                  value: `${indx + 1}`,
                  label: `${indx + 1}`,
                }))}
              onChange={(value) => setSelectedSemester(value)}
            />
          </Form.Item>
          {selectedSemester === "8" && (
            <>
              <label htmlFor="project" className="font-semibold ">
                Upload Project
              </label>
              <input
                name="project"
                type="file"
                className="inputClass bg-blue-400 text-white"
                onChange={(e) => setFile(e.currentTarget.files[0])}
              />
            </>
          )}
        </div>
      ),
    },
    2: {
      title: "Confirmation",
      render: (
        <>
          <div>Name:{studentForm.getFieldValue("name")}</div>
          <div>Email:{studentForm.getFieldValue("email")}</div>
          <div>Phone:{studentForm.getFieldValue("phone")}</div>
          <div>Enrollment Number:{studentForm.getFieldValue("rollNo")}</div>
          <div>Course:{studentForm.getFieldValue("course")}</div>
          <div>Semester:{studentForm.getFieldValue("semester")}</div>
          <Form.Item
            name="agree"
            valuePropName="checked"
            rules={[{ required: true, message: "Please confirm the details" }]}
          >
            <Checkbox>I confirm all details are correct</Checkbox>
          </Form.Item>
        </>
      ),
    },
  };

  const handleGoBack = () => {
    if (stepIndex === 0) return;
    setStepIndex((prev) => prev - 1);
  };

  const handleNext = async () => {
    let isValid = false;
    if (stepIndex === 0) {
      isValid = await handleValidation(studentForm, ["name", "email", "phone"]);
    } else if (stepIndex === 1) {
      isValid = await handleValidation(studentForm, [
        ("rollNo", "course", "semester"),
      ]);
    } else {
      isValid = await handleValidation(studentForm, ["agree"]);
    }
    if (isValid) {
      setStepIndex((prev) => prev + 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    const newStudent = studentForm.getFieldValue();
    const alreadyPresent =
      students.length > 0
        ? students.find((s) => s.email === newStudent.email)
        : null;
    if (alreadyPresent) {
      alert("This Email is already registered!");
      handleResetFields();
      return;
    }
    setStudents((prev) => {
      const updated = [
        ...prev,
        {
          ...newStudent,
          status: "eligible",
          project: file?.name ? file.name : null,
        },
      ];
      localStorage.setItem("students", JSON.stringify(updated));
      return updated;
    });

    setTimeout(() => {
      handleResetFields();
      alert("Student successfully registered!");
    }, 2000);
  };

  const handleResetFields = () => {
    setLoading(false);
    setAddModal(false);
    setSelectedSemester("");
    setFile(null);
    studentForm.resetFields();
  };

  const handleQuery = (e) => {
    const q = e.currentTarget.value.trim();
    if (q) {
      const filtered = students.filter((s) =>
        Object.values(s).some((value) =>
          String(value).toLowerCase().includes(q.toLowerCase()),
        ),
      );
      setFilteredStudents(filtered);
    } else {
      setFilteredStudents(students);
    }
    setQuery(q);
  };

  const dataColumns = [
    {
      title: "Name",
      dataIndex: "name",
      render: (_, record) => {
        return <span className="text-sm text-gray-500">{record?.name}</span>;
      },
    },
    {
      title: "Email",
      dataIndex: "email",
      render: (_, record) => (
        <span className="text-sm text-gray-500">{record?.email}</span>
      ),
    },
    {
      title: "Enrollment Number",
      dataIndex: "rollNo",
      render: (_, record) => (
        <span className="text-sm text-gray-500">{record?.rollNo}</span>
      ),
    },
    {
      title: "Eligibility Status",
      dataIndex: "status",
      render: (_, record) => (
        <span
          className={`text-xs rounded-lg px-3 py-1 ${StatusObject[record?.status]?.class}`}
        >
          {StatusObject[record?.status]?.text}
        </span>
      ),
    },
  ];

  return (
    <div className="px-10 md:px-15 xl:px-20 ">
      <div className="my-10 flex justify-between items-center">
        <h2 className="text-2xl font-bold">Students Table</h2>
        <div className="border border-neutral-300 rounded-md py-2 px-3 flex items-center gap-5">
          <CiSearch />
          <input
            type="text"
            className="outline-none"
            value={query}
            onChange={handleQuery}
          />
        </div>
        <button
          className="bg-blue-400 hover:bg-blue-500 transition-all cursor-pointer px-4 py-3 rounded-lg text-white"
          onClick={() => setAddModal(true)}
        >
          + Add User
        </button>
      </div>
      <Table
        rowSelection={rowSelection}
        rowKey={(record) => record.email}
        dataSource={filteredStudents}
        columns={dataColumns}
        pagination={{
          simple: false,
          current: currentPage,
          total: totalItems,
          locale: { items_per_page: "" },
          defaultPageSize: pageSize,
          showSizeChanger: true,
          responsive: true,
          position: ["topRight"],
          pageSizeOptions: [5, 10],
          onChange: (page, pageSize) => {
            setCurrentPage(page);
            setPageSize(pageSize);
          },
        }}
      />
      <Modal
        title="Add User"
        open={isAddModalOpen}
        onCancel={() => handleResetFields()}
        footer={null}
      >
        <Form form={studentForm} layout="vertical">
          <div className="bg-neutral-200 border border-neutral-200 rounded-full w-[100%] h-3 my-3 relative">
            <span
              className={`absolute left-0 top-0 bottom-0 rounded-l-full bg-blue-500 w-10 h-[inherit] ${(stepIndex + 1) / 3 === 1 ? "rounded-r-full" : ""}`}
              style={{ width: `${((stepIndex + 1) / 3) * 100}%` }}
            ></span>
          </div>

          <h2 className="font-semibold text-lg text-center mt-5">
            {steps[stepIndex]?.title}
          </h2>

          {steps[stepIndex]?.render}

          <div className="flex items-center gap-5 justify-center mt-10">
            <button
              className={`border px-3 py-1 rounded-lg flex items-center gap-3 cursor-pointer ${stepIndex === 0 ? "border-neutral-400 text-neutral-400" : "border-blue-400 text-blue-400"}`}
              onClick={handleGoBack}
            >
              <FaArrowLeft
                className={` ${stepIndex === 0 ? "text-neutral-400 " : "text-blue-400"}`}
              />
              Prev
            </button>
            {stepIndex === 2 ? (
              <button
                className="bg-blue-400 hover:bg-blue-500 transition-all cursor-pointer px-3 py-1.5 rounded-lg text-white flex items-center gap-4"
                onClick={handleSubmit}
              >
                {loading && <Loader />}
                Submit
              </button>
            ) : (
              <button
                className={`border px-3 py-1 rounded-lg flex items-center gap-3 cursor-pointer border-blue-400 text-blue-400`}
                onClick={handleNext}
              >
                Next
                <FaArrowRight className="text-blue-400" />
              </button>
            )}
          </div>
        </Form>
      </Modal>
    </div>
  );
}

export default App;
