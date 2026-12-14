using Lab2.DataAccess.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace Lab2.DataAccess.Services
{
    public class GradeRepositoryService : IGradeRepository
    {
        private readonly StudentDbContext _dbContext;

        public GradeRepositoryService(StudentDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public int Add(Grade grade)
        {
            _dbContext.Grades.Add(grade);
            _dbContext.SaveChanges();
            return grade.Id;
        }

        public Grade? GetById(int id)
        {
            return _dbContext.Grades
                .Include(s => s.Subject)
                .FirstOrDefault(s => s.Id == id);
        }
    }
}
