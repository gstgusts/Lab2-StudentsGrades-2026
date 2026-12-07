using Lab2.DataAccess.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Lab2.DataAccess.Services
{
    public class StudentRepositoryService : IStudentRepository
    {
        private readonly StudentDbContext _dbContext;

        public StudentRepositoryService(StudentDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public IEnumerable<Student> GetAll()
        {
            return _dbContext.Students.Include(s => s.Grades).ToList();
        }

        public IEnumerable<Subject> GetSubjects()
        {
            return _dbContext.Subjects.ToList();
        }

        public IEnumerable<Student> Search(string? code, string? name, string? surname)
        {
            var query = _dbContext.Students.Include(s => s.Grades).AsQueryable();

            if (!string.IsNullOrEmpty(code))
            {
                query = query.Where(s => s.Code == code);
            }

            if (!string.IsNullOrEmpty(name))
            {
                query = query.Where(s => s.Name.Contains(name));
            }

            if (!string.IsNullOrEmpty(surname))
            {
                query = query.Where(s => s.Surname.Contains(surname));
            }

            return query.ToList();
        }

        public Student? GetById(int id)
        {
            return _dbContext.Students
                .Include(s => s.Grades)
                .ThenInclude(g => g.Subject)
                .FirstOrDefault(s => s.Id == id);
        }

        public bool Exists(int id)
        {
            return _dbContext.Students.AsNoTracking().Any(s => s.Id == id);
        }

        public int Add(Student student)
        {
            _dbContext.Students.Add(student);
            _dbContext.SaveChanges();
            return student.Id;
        }

        public void Update(Student student)
        {
            _dbContext.Students.Update(student);
            _dbContext.SaveChanges();
        }

        public void Delete(int id)
        {
            var student = GetById(id);

            if (student == null) return;

            _dbContext.Students.Remove(student);
            _dbContext.SaveChanges();
        }

        public IEnumerable<Grade> GetGradesByStudentId(int studentId)
        {
            var student = GetById(studentId);

            if (student == null) return Enumerable.Empty<Grade>();

            return student.Grades.ToList();
        }
    }
}
