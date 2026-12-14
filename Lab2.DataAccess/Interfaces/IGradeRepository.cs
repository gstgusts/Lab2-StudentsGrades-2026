using System;
using System.Collections.Generic;
using System.Text;

namespace Lab2.DataAccess.Interfaces
{
    public interface IGradeRepository
    {
        Grade? GetById(int id);
        int Add(Grade grade);
    }
}
